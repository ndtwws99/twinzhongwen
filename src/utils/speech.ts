export function canSpeak(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

export function stopSpeaking(): void {
  if (!canSpeak()) return;
  try {
    window.speechSynthesis.cancel();
  } catch {
    // ignore browser speech errors
  }
}

export function speakChinese(
  text: string,
  options?: { rate?: number; onEnd?: () => void; onError?: () => void },
): boolean {
  if (!canSpeak()) {
    options?.onError?.();
    return false;
  }

  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'zh-CN';
    utterance.rate = options?.rate ?? 0.9;
    utterance.pitch = 1;

    const voices = window.speechSynthesis.getVoices();
    const zhVoice =
      voices.find((v) => v.lang === 'zh-CN') ??
      voices.find((v) => v.lang.toLowerCase().startsWith('zh'));
    if (zhVoice) {
      utterance.voice = zhVoice;
    }

    utterance.onend = () => options?.onEnd?.();
    utterance.onerror = () => options?.onError?.();
    window.speechSynthesis.speak(utterance);
    return true;
  } catch {
    options?.onError?.();
    return false;
  }
}

export function speakSequence(
  lines: string[],
  rate = 0.88,
  onLineChange?: (index: number) => void,
  onDone?: () => void,
): () => void {
  let cancelled = false;

  const playAt = (index: number) => {
    if (cancelled || index >= lines.length) {
      onLineChange?.(-1);
      onDone?.();
      return;
    }
    onLineChange?.(index);
    const ok = speakChinese(lines[index], {
      rate,
      onEnd: () => {
        if (!cancelled) {
          setTimeout(() => playAt(index + 1), 350);
        }
      },
      onError: () => {
        if (!cancelled) {
          onLineChange?.(-1);
          onDone?.();
        }
      },
    });
    if (!ok) {
      onLineChange?.(-1);
      onDone?.();
    }
  };

  playAt(0);
  return () => {
    cancelled = true;
    stopSpeaking();
    onLineChange?.(-1);
  };
}

export interface SpeechRecognitionLike {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  continuous: boolean;
  start: () => void;
  stop: () => void;
  abort: () => void;
  onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
}

export function getSpeechRecognitionConstructor(): (new () => SpeechRecognitionLike) | null {
  if (typeof window === 'undefined') return null;
  const win = window as unknown as {
    SpeechRecognition?: new () => SpeechRecognitionLike;
    webkitSpeechRecognition?: new () => SpeechRecognitionLike;
  };
  return win.SpeechRecognition ?? win.webkitSpeechRecognition ?? null;
}

export function isRunningInRestrictedIframe(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return window.self !== window.top;
  } catch {
    return true;
  }
}
