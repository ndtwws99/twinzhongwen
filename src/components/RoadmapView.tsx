import {
  ArrowRight,
  BookOpen,
  Check,
  FileText,
  Flame,
  MessageSquare,
  Mic,
  Star,
  Trophy,
} from 'lucide-react';
import { HSK_LEVELS } from '../data/levels';
import { VOCAB_LIST } from '../data/vocab';
import { DIALOGUE_LESSONS } from '../data/dialogues';
import { GRAMMAR_POINTS } from '../data/grammar';
import { SPEAKING_PROMPTS } from '../data/speaking';
import { calculateDailyPercent } from '../utils/learning';
import type { AppTab, HskLevel, LearningProgress } from '../types';

interface RoadmapViewProps {
  progress: LearningProgress;
  onOpenModule: (level: HskLevel, tab: Exclude<AppTab, 'roadmap'>) => void;
  onStartSpeaking: () => void;
}

const GUIDE_STEPS = [
  {
    num: '01.',
    title: 'Từ vựng thẻ lật',
    desc: 'Lật thẻ nhớ chữ Hán, pinyin, Hán-Việt và bấm nghe mẫu; đánh dấu đã thuộc nhận +2 XP.',
  },
  {
    num: '02.',
    title: 'Bài khoá hội thoại',
    desc: 'Nghe từng câu hoặc cả đoạn hội thoại thực tế, bật tắt pinyin và dịch tiếng Việt.',
  },
  {
    num: '03.',
    title: 'Ngữ pháp & Phát âm',
    desc: 'Nắm chắc công thức tránh lỗi sai, sau đó đọc theo micro để chấm điểm từng chữ.',
  },
  {
    num: '04.',
    title: 'Kiểm tra cuối cấp',
    desc: 'Làm 10 câu trắc nghiệm trộn 3 dạng (nghĩa, pinyin, nghe) — đạt 80% để hoàn tất cấp.',
  },
];

export function RoadmapView({
  progress,
  onOpenModule,
  onStartSpeaking,
}: RoadmapViewProps) {
  const dailyPercent = calculateDailyPercent(progress);
  const masteredSet = new Set(progress.masteredIds);

  return (
    <div className="space-y-14 pb-10">
      {/* Hero Split */}
      <section className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12">
        <div className="flex flex-col justify-between lg:col-span-7">
          <div>
            <p className="text-sm font-medium text-[#56635A]">
              Chuẩn HSK 3.0 · 6 cấp độ · Tự học có lộ trình
            </p>
            <h1 className="text-balance mt-3 text-[clamp(2.2rem,4vw,3.4rem)] font-extrabold leading-[1.1] tracking-tight text-[#17211B]">
              Học tiếng Trung <span className="text-[#D63A2F]">HSK 3.0</span>
              <br />
              từ cấp 1 đến cấp 6
            </h1>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-[#56635A]">
              Mỗi cấp gồm trọn bộ 5 chặng: từ vựng thẻ lật có giọng đọc mẫu, bài khoá hội thoại,
              ngữ pháp giải thích tiếng Việt, luyện nói chấm phát âm và kiểm tra chấm điểm.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => onOpenModule(progress.lastLevel, 'vocab')}
                className="inline-flex items-center gap-2 whitespace-nowrap rounded-lg bg-[#2E7D32] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#256628]"
              >
                Bắt đầu học HSK {progress.lastLevel}
                <ArrowRight className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={onStartSpeaking}
                className="inline-flex items-center gap-2 whitespace-nowrap rounded-lg border border-[#CFD8CE] bg-white px-5 py-3 text-sm font-semibold text-[#17211B] transition-colors hover:bg-[#F1F5F0]"
              >
                <Mic className="h-4 w-4 text-[#D63A2F]" />
                Luyện phát âm ngay
              </button>
            </div>
          </div>

          {/* Inline Progress Strip */}
          <div className="mt-10 grid grid-cols-1 gap-5 border-t border-[#E0E6DF] pt-5 sm:grid-cols-3">
            <div>
              <div className="flex items-center gap-1.5 text-xs font-medium text-[#56635A]">
                <Flame className="h-4 w-4 text-[#C25E00]" />
                Chuỗi ngày học
              </div>
              <p className="mt-1 text-xl font-bold text-[#17211B] tabular-nums">
                {progress.streak} ngày
              </p>
            </div>
            <div>
              <div className="flex items-center gap-1.5 text-xs font-medium text-[#56635A]">
                <Star className="h-4 w-4 text-[#B7791F]" />
                Tổng điểm tích luỹ
              </div>
              <p className="mt-1 text-xl font-bold text-[#17211B] tabular-nums">
                {progress.xp} XP
              </p>
            </div>
            <div>
              <div className="flex items-center justify-between text-xs font-medium text-[#56635A]">
                <span>Mục tiêu hôm nay</span>
                <span className="font-mono-num text-[#17211B]">
                  {progress.dailyXp}/{progress.dailyGoal} XP
                </span>
              </div>
              <div className="mt-2.5 h-2.5 w-full overflow-hidden rounded-full bg-[#E3EAE2]">
                <div
                  className="h-full rounded-full bg-[#2E7D32] transition-all duration-300"
                  style={{ width: `${dailyPercent}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-5">
          <div className="relative h-64 overflow-hidden rounded-2xl border border-[#E0E6DF] bg-[#EAEFE9] lg:h-full lg:min-h-[360px]">
            <img
              src="/src/assets/images/hero_hsk_study_desk_1798006968279.jpg"
              alt="Bàn học tiếng Trung với sổ tay chữ Hán và chén trà gốm men ngọc"
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover"
            />
          </div>
        </div>
      </section>

      {/* 4-Step Guide */}
      <section className="border-y border-[#E0E6DF] py-10">
        <div className="mb-6 flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-xl font-bold tracking-tight text-[#17211B]">
            Mới bắt đầu? Học theo 4 bước này
          </h2>
          <span className="text-xs text-[#56635A]">
            Tiến độ, XP và chuỗi ngày tự động lưu ngay trên trình duyệt
          </span>
        </div>

        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {GUIDE_STEPS.map((step) => (
            <div key={step.num}>
              <h3 className="text-sm font-bold text-[#17211B]">
                <span className="mr-1.5 font-mono-num text-[#2E7D32]">{step.num}</span>
                {step.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#56635A]">
                {step.desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Speaking Spotlight */}
      <section className="overflow-hidden rounded-2xl border border-[#E5C5C2] bg-[#D63A2F] text-white">
        <div className="grid grid-cols-1 items-stretch md:grid-cols-12">
          <div className="flex flex-col justify-center p-7 sm:p-10 md:col-span-7">
            <h2 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
              Luyện nói &amp; chấm điểm phát âm
            </h2>
            <p className="mt-3 max-w-lg text-sm leading-relaxed text-white/90 sm:text-base">
              Đọc to từ và câu mẫu tiếng Trung, hệ thống đối chiếu từng chữ Hán và chấm điểm
              phần trăm ngay tức thì — đồng thời gợi ý sửa thanh điệu và biến điệu cho người Việt.
            </p>
            <div className="mt-6">
              <button
                type="button"
                onClick={onStartSpeaking}
                className="inline-flex items-center gap-2 whitespace-nowrap rounded-lg bg-white px-5 py-2.5 text-sm font-bold text-[#B92C24] transition-colors hover:bg-[#FFF5F4]"
              >
                Bắt đầu luyện nói
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
          <div className="relative h-64 md:col-span-5 md:h-auto md:min-h-[290px]">
            <img
              src="/src/assets/images/pronunciation_studio_mic_1798007194387.jpg"
              alt="Micro thu âm luyện phát âm tiếng Trung"
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover object-[50%_22%]"
            />
          </div>
        </div>
      </section>

      {/* Duolingo-style Vertical Roadmap for HSK 1-6 */}
      <section aria-label="Lộ trình 6 cấp HSK 3.0" className="space-y-12">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-2xl font-extrabold tracking-tight text-[#17211B]">
            Lộ trình học 6 cấp độ
          </h2>
          <p className="text-sm text-[#56635A] tabular-nums">
            {VOCAB_LIST.length} từ vựng · {DIALOGUE_LESSONS.length} bài khoá ·{' '}
            {GRAMMAR_POINTS.length} điểm ngữ pháp · {SPEAKING_PROMPTS.length} câu luyện nói
          </p>
        </div>

        <div className="space-y-14">
          {HSK_LEVELS.map((meta) => {
            const levelVocab = VOCAB_LIST.filter((v) => v.level === meta.level);
            const masteredCount = levelVocab.filter((v) => masteredSet.has(v.id)).length;
            const vocabPct =
              levelVocab.length > 0 ? Math.round((masteredCount / levelVocab.length) * 100) : 0;

            const levelDialogues = DIALOGUE_LESSONS.filter((d) => d.level === meta.level);
            const completedDialogueCount = levelDialogues.filter((d) =>
              progress.completedDialogues.includes(d.id),
            ).length;

            const levelGrammar = GRAMMAR_POINTS.filter((g) => g.level === meta.level);
            const completedGrammarCount = levelGrammar.filter((g) =>
              progress.completedGrammar.includes(g.id),
            ).length;

            const levelSpeaking = SPEAKING_PROMPTS.filter((s) => s.level === meta.level);
            const passedSpeakingCount = levelSpeaking.filter(
              (s) => (progress.speakingBestScores[s.id] ?? 0) >= 70,
            ).length;

            const bestQuizScore = progress.quizBestScores[meta.level];

            const stages: {
              tab: Exclude<AppTab, 'roadmap'>;
              title: string;
              detail: string;
              icon: typeof BookOpen;
              done: boolean;
            }[] = [
              {
                tab: 'vocab',
                title: `Từ vựng HSK ${meta.level}`,
                detail: `${levelVocab.length} từ · ${vocabPct}% đã thuộc`,
                icon: BookOpen,
                done: levelVocab.length > 0 && masteredCount === levelVocab.length,
              },
              {
                tab: 'dialogue',
                title: `Bài khoá HSK ${meta.level}`,
                detail: `${levelDialogues.length} bài hội thoại · ${completedDialogueCount} đã hoàn thành`,
                icon: MessageSquare,
                done:
                  levelDialogues.length > 0 &&
                  completedDialogueCount === levelDialogues.length,
              },
              {
                tab: 'grammar',
                title: `Ngữ pháp HSK ${meta.level}`,
                detail: `${levelGrammar.length} điểm ngữ pháp · ${completedGrammarCount} đã xem`,
                icon: FileText,
                done:
                  levelGrammar.length > 0 &&
                  completedGrammarCount === levelGrammar.length,
              },
              {
                tab: 'speaking',
                title: `Luyện nói HSK ${meta.level}`,
                detail: `${levelSpeaking.length} câu mẫu · ${passedSpeakingCount} đạt chuẩn`,
                icon: Mic,
                done:
                  levelSpeaking.length > 0 &&
                  passedSpeakingCount === levelSpeaking.length,
              },
              {
                tab: 'quiz',
                title: `Kiểm tra HSK ${meta.level}`,
                detail:
                  bestQuizScore !== undefined
                    ? `Điểm cao nhất: ${bestQuizScore}%`
                    : '10 câu trộn 3 dạng chấm điểm',
                icon: Trophy,
                done: (bestQuizScore ?? 0) >= 80,
              },
            ];

            return (
              <div key={meta.level} className="space-y-8">
                {/* Level Banner */}
                <div
                  className="flex flex-wrap items-center justify-between gap-4 rounded-xl px-6 py-5 text-white"
                  style={{ backgroundColor: meta.accent }}
                >
                  <div>
                    <h3 className="text-lg font-extrabold sm:text-xl">{meta.title}</h3>
                    <p className="mt-1 text-xs text-white/90 sm:text-sm tabular-nums">
                      {levelVocab.length} từ vựng · {levelDialogues.length} bài khoá ·{' '}
                      {levelGrammar.length} ngữ pháp · Đã thuộc {masteredCount}/
                      {levelVocab.length} ({vocabPct}%)
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onOpenModule(meta.level, 'vocab')}
                    className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg bg-white px-4 py-2 text-sm font-bold transition-colors hover:bg-white/90"
                    style={{ color: meta.accentDark }}
                  >
                    Vào học
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>

                {/* Vertical Stage Path */}
                <div className="relative mx-auto max-w-lg py-2">
                  <div
                    aria-hidden="true"
                    className="absolute bottom-8 left-[27px] top-8 w-[2px] border-l-2 border-dashed border-[#CBD4CA]"
                  />
                  <div className="space-y-5">
                    {stages.map((stage) => {
                      const Icon = stage.icon;
                      return (
                        <div key={stage.tab} className="relative flex">
                          <button
                            type="button"
                            onClick={() => onOpenModule(meta.level, stage.tab)}
                            className="group flex w-full items-center gap-5 text-left transition-transform duration-150 hover:translate-x-1"
                          >
                            <span
                              className="relative z-10 flex h-14 w-14 shrink-0 items-center justify-center rounded-full border-2 bg-white transition-transform duration-150 group-hover:scale-105"
                              style={{
                                backgroundColor: stage.done ? meta.accent : '#FFFFFF',
                                borderColor: meta.accent,
                                color: stage.done ? '#FFFFFF' : meta.accent,
                              }}
                            >
                              {stage.done ? (
                                <Check className="h-6 w-6" strokeWidth={2.75} />
                              ) : (
                                <Icon className="h-6 w-6" strokeWidth={2} />
                              )}
                            </span>

                            <span className="flex-1 rounded-xl border border-[#E0E6DF] bg-white px-5 py-3.5 transition-colors group-hover:border-[#BAC5B9]">
                              <span className="block text-sm font-bold text-[#17211B]">
                                {stage.title}
                              </span>
                              <span className="mt-0.5 block text-xs text-[#56635A] tabular-nums">
                                {stage.detail}
                              </span>
                            </span>
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
