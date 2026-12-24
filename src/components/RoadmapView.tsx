import {
  ArrowRight,
  BookOpen,
  Check,
  FileText,
  Flame,
  MessageSquare,
  Mic,
  Snowflake,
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
import heroStudyDeskImg from '../assets/images/noel_hsk_study_desk_1798076855582.jpg';
import pronunciationMicImg from '../assets/images/noel_speaking_studio_1798076854178.jpg';

interface RoadmapViewProps {
  progress: LearningProgress;
  userVocabCount: number;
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
  userVocabCount,
  onOpenModule,
  onStartSpeaking,
}: RoadmapViewProps) {
  const dailyPercent = calculateDailyPercent(progress);
  const masteredSet = new Set(progress.masteredIds);
  const totalVocabOnWeb = VOCAB_LIST.length + userVocabCount;

  return (
    <div className="space-y-10 pb-8 sm:space-y-14 sm:pb-10">
      {/* Hero Split */}
      <section className="grid grid-cols-1 items-stretch gap-6 sm:gap-8 lg:grid-cols-12">
        <div className="flex flex-col justify-between lg:col-span-7">
          <div>
            <p className="inline-flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-medium text-[#4D635B] sm:text-sm">
              <Snowflake aria-hidden="true" className="h-4 w-4 shrink-0 text-[#1B5E3F]" />
              <span>Giáng sinh an lành</span>
              <span aria-hidden="true">·</span>
              <span>HSK 3.0 (Cấp 1–6)</span>
              <span aria-hidden="true">·</span>
              <span className="font-semibold text-[#142620]">Tác giả: Ngô Duy Thắng</span>
            </p>
            <h1 className="text-balance mt-3 text-[clamp(2rem,4.5vw,3.4rem)] font-extrabold leading-[1.12] tracking-tight text-[#142620]">
              Học tiếng Trung <span className="text-[#C42B2B]">HSK 3.0</span>
              <br />
              từ cấp 1 đến cấp 6
            </h1>
            <p className="mt-3.5 max-w-xl text-sm leading-relaxed text-[#4D635B] sm:mt-4 sm:text-base">
              Mỗi cấp gồm trọn bộ 5 chặng: từ vựng thẻ lật có giọng đọc mẫu, bài khoá hội thoại,
              ngữ pháp giải thích tiếng Việt, luyện nói chấm phát âm và kiểm tra chấm điểm.
            </p>

            <div className="mt-6 flex flex-col gap-3 sm:mt-7 sm:flex-row sm:flex-wrap sm:items-center sm:gap-4">
              <button
                type="button"
                onClick={() => onOpenModule(progress.lastLevel, 'vocab')}
                className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-[#1B5E3F] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#144A31] active:scale-[0.98] sm:w-auto"
              >
                Bắt đầu học HSK {progress.lastLevel}
                <ArrowRight className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={onStartSpeaking}
                className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 whitespace-nowrap rounded-lg border border-[#CEDAD3] bg-white px-5 py-3 text-sm font-semibold text-[#142620] transition-colors hover:bg-[#EFF4F1] active:scale-[0.98] sm:w-auto"
              >
                <Mic className="h-4 w-4 text-[#C42B2B]" />
                Luyện phát âm ngay
              </button>
            </div>
          </div>

          {/* Inline Progress Strip */}
          <div className="mt-8 grid grid-cols-2 gap-4 border-t border-[#DCE4E0] pt-5 sm:mt-10 sm:grid-cols-4 sm:gap-5">
            <div>
              <div className="flex items-center gap-1.5 text-xs font-medium text-[#4D635B]">
                <Flame className="h-4 w-4 text-[#C42B2B]" />
                Chuỗi ngày học
              </div>
              <p className="mt-1 text-xl font-bold text-[#142620] tabular-nums">
                {progress.streak} ngày
              </p>
            </div>
            <div>
              <div className="flex items-center gap-1.5 text-xs font-medium text-[#4D635B]">
                <Star className="h-4 w-4 text-[#B8862D]" />
                Tổng điểm tích luỹ
              </div>
              <p className="mt-1 text-xl font-bold text-[#142620] tabular-nums">
                {progress.xp} XP
              </p>
            </div>
            <div>
              <div className="flex items-center gap-1.5 text-xs font-medium text-[#4D635B]">
                <BookOpen className="h-4 w-4 text-[#1B5E3F]" />
                Kho từ vựng
              </div>
              <p className="mt-1 text-xl font-bold text-[#142620] tabular-nums">
                {totalVocabOnWeb} từ
              </p>
              <p className="text-[11px] text-[#4D635B] tabular-nums">
                {VOCAB_LIST.length} gốc · +{userVocabCount} user
              </p>
            </div>
            <div className="col-span-2 sm:col-span-1">
              <div className="flex items-center justify-between text-xs font-medium text-[#4D635B]">
                <span>Mục tiêu hôm nay</span>
                <span className="font-mono-num text-[#142620]">
                  {progress.dailyXp}/{progress.dailyGoal} XP
                </span>
              </div>
              <div className="mt-2.5 h-2.5 w-full overflow-hidden rounded-full bg-[#E1E8E4]">
                <div
                  className="h-full rounded-full bg-[#1B5E3F] transition-all duration-300"
                  style={{ width: `${dailyPercent}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-5">
          <div className="relative h-56 overflow-hidden rounded-2xl border border-[#D8E2DC] bg-[#E8EFEA] shadow-sm sm:h-72 lg:h-full lg:min-h-[360px]">
            <img
              src={heroStudyDeskImg}
              alt="Bàn học tiếng Trung mùa Giáng sinh với cành thông, sổ tay chữ Hán và chén trà nóng"
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover"
            />
          </div>
        </div>
      </section>

      {/* 4-Step Guide */}
      <section className="border-y border-[#DCE4E0] py-8 sm:py-10">
        <div className="mb-5 flex flex-wrap items-baseline justify-between gap-2 sm:mb-6">
          <h2 className="text-lg font-bold tracking-tight text-[#142620] sm:text-xl">
            Mới bắt đầu? Học theo 4 bước này
          </h2>
          <span className="text-xs text-[#4D635B]">
            Tiến độ, XP và chuỗi ngày tự động lưu ngay trên trình duyệt
          </span>
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 sm:gap-8 lg:grid-cols-4">
          {GUIDE_STEPS.map((step) => (
            <div key={step.num}>
              <h3 className="text-sm font-bold text-[#142620]">
                <span className="mr-1.5 font-mono-num text-[#1B5E3F]">{step.num}</span>
                {step.title}
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-[#4D635B] sm:mt-2">
                {step.desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Speaking Spotlight — Festive Holly Crimson */}
      <section className="relative overflow-hidden rounded-2xl border border-[#A02323]/20 bg-[#B82626] text-white shadow-sm">
        <div aria-hidden="true" className="noel-ribbon h-1 w-full opacity-90" />
        <div className="grid grid-cols-1 items-stretch md:grid-cols-12">
          <div className="relative flex flex-col justify-center p-6 sm:p-8 lg:p-10 md:col-span-7">
            <Snowflake
              aria-hidden="true"
              className="pointer-events-none absolute right-6 top-6 h-12 w-12 text-white/10 sm:h-14 sm:w-14"
              strokeWidth={1.25}
            />
            <h2 className="text-xl font-extrabold tracking-tight sm:text-2xl lg:text-3xl">
              Luyện nói &amp; chấm điểm phát âm
            </h2>
            <p className="mt-2.5 max-w-lg text-sm leading-relaxed text-white/90 sm:mt-3 sm:text-base">
              Đọc to từ và câu mẫu tiếng Trung, hệ thống đối chiếu từng chữ Hán và chấm điểm
              phần trăm ngay tức thì — đồng thời gợi ý sửa thanh điệu và biến điệu cho người Việt.
            </p>
            <div className="mt-5 sm:mt-6">
              <button
                type="button"
                onClick={onStartSpeaking}
                className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-white px-5 py-2.5 text-sm font-bold text-[#9C1E1E] transition-colors hover:bg-[#FFF6F5] active:scale-[0.98] sm:w-auto"
              >
                Bắt đầu luyện nói
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
          <div className="relative h-52 sm:h-64 md:col-span-5 md:h-auto md:min-h-[270px]">
            <img
              src={pronunciationMicImg}
              alt="Micro thu âm luyện phát âm tiếng Trung trong không gian Giáng sinh ấm áp"
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover object-[50%_28%]"
            />
          </div>
        </div>
      </section>

      {/* Duolingo-style Vertical Roadmap for HSK 1-6 */}
      <section aria-label="Lộ trình 6 cấp HSK 3.0" className="space-y-12">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-2xl font-extrabold tracking-tight text-[#142620]">
            Lộ trình học 6 cấp độ
          </h2>
          <p className="text-sm text-[#4D635B] tabular-nums">
            {totalVocabOnWeb} từ vựng ({VOCAB_LIST.length} giáo trình + {userVocabCount} user thêm) ·{' '}
            {DIALOGUE_LESSONS.length} bài khoá · {GRAMMAR_POINTS.length} điểm ngữ pháp ·{' '}
            {SPEAKING_PROMPTS.length} câu luyện nói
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
                  className="flex flex-wrap items-center justify-between gap-4 rounded-xl px-6 py-5 text-white shadow-sm"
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
                    className="inline-flex min-h-[42px] items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg bg-white px-4 py-2 text-sm font-bold transition-colors hover:bg-white/90 active:scale-[0.98]"
                    style={{ color: meta.accentDark }}
                  >
                    Vào học
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>

                {/* Vertical Stage Path */}
                <div className="relative mx-auto max-w-xl py-1 sm:py-2">
                  <div
                    aria-hidden="true"
                    className="absolute bottom-8 left-[25px] top-8 w-[2px] border-l-2 border-dashed border-[#C7D3CC] sm:left-[27px]"
                  />
                  <div className="space-y-4 sm:space-y-5">
                    {stages.map((stage) => {
                      const Icon = stage.icon;
                      return (
                        <div key={stage.tab} className="relative flex">
                          <button
                            type="button"
                            onClick={() => onOpenModule(meta.level, stage.tab)}
                            className="group flex w-full items-center gap-3.5 text-left transition-transform duration-150 active:scale-[0.99] sm:gap-5 sm:hover:translate-x-1"
                          >
                            <span
                              className="relative z-10 flex h-12 w-12 shrink-0 items-center justify-center rounded-full border-2 bg-white transition-transform duration-150 sm:h-14 sm:w-14 sm:group-hover:scale-105"
                              style={{
                                backgroundColor: stage.done ? meta.accent : '#FFFFFF',
                                borderColor: meta.accent,
                                color: stage.done ? '#FFFFFF' : meta.accent,
                              }}
                            >
                              {stage.done ? (
                                <Check className="h-5 w-5 sm:h-6 sm:w-6" strokeWidth={2.75} />
                              ) : (
                                <Icon className="h-5 w-5 sm:h-6 sm:w-6" strokeWidth={2} />
                              )}
                            </span>

                            <span className="flex-1 rounded-xl border border-[#DCE4E0] bg-white px-4 py-3 transition-colors group-hover:border-[#B5C4BC] sm:px-5 sm:py-3.5">
                              <span className="block text-sm font-bold text-[#142620]">
                                {stage.title}
                              </span>
                              <span className="mt-0.5 block text-xs text-[#4D635B] tabular-nums">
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
