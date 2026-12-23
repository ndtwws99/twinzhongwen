import { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Mic,
  MicOff,
  RotateCcw,
  Volume2,
} from 'lucide-react';
import { SPEAKING_PROMPTS } from '../data/speaking';
import { scorePronunciation } from '../utils/learning';
import {
  getSpeechRecognitionConstructor,
  isRunningInRestrictedIframe,
  speakChinese,
  type SpeechRecognitionLike,
} from '../utils/speech';
import { LevelNavStrip } from './LevelNavStrip';
import type {
  AppTab,
  HskLevel,
  LearningProgress,
  PronunciationScore,
} from '../types';

interface SpeakingViewProps {
  level: HskLevel;
  progress: LearningProgress;
  onRecordScore: (promptId: string, score: number) => void;
  onSelectLevel: (level: HskLevel) => void;
  onSelectTab: (tab: AppTab) => void;
  onBackToRoadmap: () => void;
}

export function SpeakingView({
  level,
  progress,
  onRecordScore,
  onSelectLevel,
  onSelectTab,
  onBackToRoadmap,
}: SpeakingViewProps) {
  const prompts = SPEAKING_PROMPTS.filter((item) => item.level === level);
  const [selectedId, setSelectedId] = useState<string>(prompts[0]?.id ?? '');
  const [listening, setListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [manualInput, setManualInput] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [result, setResult] = useState<PronunciationScore | null>(null);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);

  const currentPrompt = prompts.find((item) => item.id === selectedId) ?? prompts[0];
  const speechSupported = Boolean(getSpeechRecognitionConstructor());
  const inIframe = isRunningInRestrictedIframe();

  useEffect(() => {
    setSelectedId(prompts[0]?.id ?? '');
    setTranscript('');
    setManualInput('');
    setErrorMsg('');
    setResult(null);
    recognitionRef.current?.abort();
    setListening(false);
  }, [level]);

  useEffect(() => {
    return () => {
      recognitionRef.current?.abort();
    };
  }, []);

  const evaluateText = (spoken: string) => {
    if (!currentPrompt) return;
    const scored = scorePronunciation(currentPrompt.hanzi, spoken);
    setTranscript(spoken);
    setResult(scored);
    onRecordScore(currentPrompt.id, scored.score);
  };

  const handleToggleMic = () => {
    if (!currentPrompt) return;
    setErrorMsg('');

    if (listening) {
      recognitionRef.current?.stop();
      setListening(false);
      return;
    }

    const RecognitionCtor = getSpeechRecognitionConstructor();
    if (!RecognitionCtor) {
      setErrorMsg(
        'Trình duyệt hiện tại chưa hỗ trợ nhận diện giọng nói. Bạn có thể mở bằng Chrome/Safari hoặc dùng ô đối chiếu chữ bên dưới.',
      );
      return;
    }

    try {
      const recognition = new RecognitionCtor();
      recognition.lang = 'zh-CN';
      recognition.interimResults = false;
      recognition.maxAlternatives = 1;
      recognition.continuous = false;

      recognition.onresult = (event) => {
        const spoken = event.results?.[0]?.[0]?.transcript ?? '';
        setListening(false);
        evaluateText(spoken);
      };

      recognition.onerror = (event) => {
        setListening(false);
        if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
          setErrorMsg(
            'Micro đang bị chặn quyền truy cập. Vui lòng cấp quyền micro trong trình duyệt hoặc mở trang trực tiếp bằng Chrome/Safari.',
          );
        } else if (event.error === 'no-speech') {
          setErrorMsg('Chưa nghe rõ giọng đọc. Bạn hãy bấm micro và nói gần hơn một chút.');
        } else {
          setErrorMsg('Không thể ghi âm lúc này. Bạn có thể thử lại hoặc nhập câu để kiểm tra.');
        }
      };

      recognition.onend = () => {
        setListening(false);
      };

      recognitionRef.current = recognition;
      setListening(true);
      recognition.start();
    } catch {
      setListening(false);
      setErrorMsg(
        'Không khởi động được micro trong môi trường này. Bạn hãy mở trực tiếp trên trình duyệt Chrome/Safari.',
      );
    }
  };

  const handleSelectPrompt = (id: string) => {
    recognitionRef.current?.abort();
    setListening(false);
    setSelectedId(id);
    setTranscript('');
    setManualInput('');
    setErrorMsg('');
    setResult(null);
  };

  return (
    <div className="pb-12">
      <LevelNavStrip
        level={level}
        activeTab="speaking"
        onSelectLevel={onSelectLevel}
        onSelectTab={onSelectTab}
        onBackToRoadmap={onBackToRoadmap}
      />

      {!currentPrompt ? (
        <div className="rounded-2xl border border-[#E0E6DF] bg-white p-10 text-center text-sm text-[#56635A]">
          Chưa có câu luyện nói cho cấp độ này.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Prompt List */}
          <aside className="space-y-2.5 lg:col-span-4">
            <h2 className="mb-3 text-xs font-semibold text-[#56635A]">
              Câu mẫu luyện nói HSK {level} ({prompts.length})
            </h2>
            {prompts.map((item, idx) => {
              const selected = item.id === currentPrompt.id;
              const best = progress.speakingBestScores[item.id];
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelectPrompt(item.id)}
                  className={`w-full rounded-xl border p-4 text-left transition-colors ${
                    selected
                      ? 'border-[#17211B] bg-white shadow-sm'
                      : 'border-[#E0E6DF] bg-white/70 hover:border-[#BAC5B9] hover:bg-white'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="font-zh text-base font-bold text-[#17211B]">
                      {String(idx + 1).padStart(2, '0')}. {item.hanzi}
                    </span>
                    {best !== undefined && (
                      <span
                        className={`font-mono-num shrink-0 text-xs font-bold ${
                          best >= 70 ? 'text-[#2E7D32]' : 'text-[#C25E00]'
                        }`}
                      >
                        {best}%
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-xs text-[#56635A]">{item.vi}</p>
                </button>
              );
            })}
          </aside>

          {/* Main Studio */}
          <div className="space-y-5 lg:col-span-8">
            <div className="rounded-2xl border border-[#E0E6DF] bg-white p-6 sm:p-8">
              <p className="text-xs font-semibold text-[#56635A]">
                Bước 1 · Nghe mẫu và chú ý thanh điệu
              </p>

              <div className="mt-4 rounded-xl border border-[#EEF2ED] bg-[#FAFBF9] p-6 text-center">
                <p className="font-zh text-3xl font-bold leading-snug text-[#17211B] sm:text-4xl">
                  {currentPrompt.hanzi}
                </p>
                <p className="mt-2.5 text-base font-semibold text-[#D63A2F]">
                  {currentPrompt.pinyin}
                </p>
                <p className="mt-1.5 text-sm text-[#56635A]">{currentPrompt.vi}</p>

                <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => speakChinese(currentPrompt.hanzi, { rate: 0.9 })}
                    className="inline-flex items-center gap-2 rounded-lg border border-[#DCE3DB] bg-white px-4 py-2 text-sm font-semibold text-[#17211B] hover:bg-[#F3F6F2]"
                  >
                    <Volume2 className="h-4 w-4 text-[#D63A2F]" />
                    Nghe đọc mẫu
                  </button>
                  <button
                    type="button"
                    onClick={() => speakChinese(currentPrompt.hanzi, { rate: 0.65 })}
                    className="inline-flex items-center gap-2 rounded-lg border border-[#DCE3DB] bg-white px-4 py-2 text-sm font-medium text-[#56635A] hover:bg-[#F3F6F2]"
                  >
                    Nghe chậm
                  </button>
                </div>
              </div>

              <p className="mt-4 text-sm leading-relaxed text-[#56635A]">
                <strong className="font-semibold text-[#17211B]">Gợi ý phát âm:</strong>{' '}
                {currentPrompt.tip}
              </p>

              {/* Step 2: Mic Recording */}
              <div className="mt-7 border-t border-[#EEF2ED] pt-6">
                <p className="text-xs font-semibold text-[#56635A]">
                  Bước 2 · Bấm micro và đọc lại câu trên
                </p>

                {(inIframe || !speechSupported) && (
                  <div className="mt-3 rounded-xl border border-[#F2C6C3] bg-[#FFF5F4] p-4 text-sm leading-relaxed text-[#7F1D1D]">
                    <p className="flex items-start gap-2 font-semibold">
                      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                      <span>
                        {!speechSupported
                          ? 'Trình duyệt hiện tại chưa hỗ trợ nhận diện giọng nói Web Speech API.'
                          : 'Trang đang chạy trong khung nhúng (iframe) — quyền micro có thể bị giới hạn tuỳ trình duyệt.'}
                      </span>
                    </p>
                    <p className="mt-1.5 text-xs text-[#8C2D2D]">
                      Bạn vẫn có thể bấm nút micro bên dưới để thử nếu được cấp quyền, mở trực
                      tiếp bằng Chrome/Safari, hoặc dùng ô kiểm tra đối chiếu chữ ngay phía dưới.
                    </p>
                  </div>
                )}

                {errorMsg && (
                  <div className="mt-3 rounded-xl border border-[#F2C6C3] bg-[#FFF5F4] px-4 py-3 text-sm text-[#8C1F19]">
                    {errorMsg}
                  </div>
                )}

                <div className="mt-5 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={handleToggleMic}
                    className={`inline-flex items-center gap-2 rounded-lg px-5 py-3 text-sm font-bold text-white transition-colors ${
                      listening
                        ? 'bg-[#17211B] hover:bg-[#2A382F]'
                        : 'bg-[#D63A2F] hover:bg-[#B92C24]'
                    }`}
                  >
                    {listening ? (
                      <>
                        <MicOff className="h-4 w-4" />
                        Đang nghe... bấm để dừng
                      </>
                    ) : (
                      <>
                        <Mic className="h-4 w-4" />
                        Bắt đầu thu âm
                      </>
                    )}
                  </button>

                  {result && (
                    <button
                      type="button"
                      onClick={() => {
                        setResult(null);
                        setTranscript('');
                        setManualInput('');
                      }}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[#DCE3DB] bg-white px-4 py-3 text-sm font-semibold text-[#56635A] hover:bg-[#F3F6F2]"
                    >
                      <RotateCcw className="h-4 w-4" />
                      Đọc lại
                    </button>
                  )}
                </div>

                {/* Result Panel */}
                {result && (
                  <div className="mt-6 rounded-xl border border-[#DCE3DB] bg-[#FAFBF9] p-5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        {result.score >= 70 ? (
                          <CheckCircle2 className="h-5 w-5 text-[#2E7D32]" />
                        ) : (
                          <AlertCircle className="h-5 w-5 text-[#C25E00]" />
                        )}
                        <span className="text-base font-bold text-[#17211B]">
                          {result.levelLabel}
                        </span>
                      </div>
                      <span
                        className={`font-mono-num text-2xl font-extrabold ${
                          result.score >= 70 ? 'text-[#2E7D32]' : 'text-[#C25E00]'
                        }`}
                      >
                        {result.score}%
                      </span>
                    </div>

                    <p className="mt-2 text-sm text-[#56635A]">{result.feedback}</p>

                    <div className="mt-4 flex flex-wrap gap-2">
                      {result.chars.map((c, idx) => (
                        <span
                          key={idx}
                          className={`font-zh inline-flex h-11 min-w-[44px] items-center justify-center rounded-lg border px-2 text-xl font-bold ${
                            c.matched
                              ? 'border-[#B8DDB9] bg-[#EAF4EA] text-[#1E5622]'
                              : 'border-[#F2C6C3] bg-[#FDECEC] text-[#8C1F19]'
                          }`}
                        >
                          {c.char}
                        </span>
                      ))}
                    </div>

                    <p className="mt-3 text-xs text-[#56635A]">
                      Câu ghi nhận: <span className="font-zh font-medium text-[#17211B]">{transcript}</span> ({result.matchedCount}/{result.totalChars} chữ khớp)
                    </p>
                  </div>
                )}

                {/* Direct Hanzi Check Fallback */}
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!manualInput.trim()) return;
                    evaluateText(manualInput);
                  }}
                  className="mt-6 border-t border-[#EEF2ED] pt-5"
                >
                  <label
                    htmlFor="manual-pronunciation-check"
                    className="block text-xs font-semibold text-[#56635A]"
                  >
                    Tự đối chiếu nhanh (gõ lại câu chữ Hán bạn nghe được)
                  </label>
                  <div className="mt-2 flex flex-col gap-2 sm:flex-row">
                    <input
                      id="manual-pronunciation-check"
                      type="text"
                      value={manualInput}
                      onChange={(e) => setManualInput(e.target.value)}
                      placeholder="Nhập chữ Hán để chấm độ khớp từng ký tự..."
                      className="flex-1 rounded-lg border border-[#D4DDD3] bg-white px-3.5 py-2.5 text-sm text-[#17211B] placeholder:text-[#7B877F] focus:border-[#D63A2F] focus:outline-none"
                    />
                    <button
                      type="submit"
                      className="whitespace-nowrap rounded-lg bg-[#17211B] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#2A382F]"
                    >
                      Chấm độ khớp
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
