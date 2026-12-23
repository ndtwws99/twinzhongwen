import type { HskLevelMeta } from '../types';

export const HSK_LEVELS: HskLevelMeta[] = [
  {
    level: 1,
    title: 'HSK 1 — Nền tảng giao tiếp',
    subtitle: 'Chào hỏi & sinh hoạt cơ bản',
    description:
      'Chào hỏi, giới thiệu bản thân, gia đình, số đếm, thời gian, ăn uống, mua sắm và những mẫu câu giao tiếp hằng ngày thiết yếu nhất.',
    accent: '#2E7D32',
    accentSoft: '#EAF4EA',
    accentDark: '#1F5A22',
  },
  {
    level: 2,
    title: 'HSK 2 — Giao tiếp thường ngày',
    subtitle: 'Học tập, đi lại & hỏi đường',
    description:
      'Trao đổi về lịch trình, sở thích, thời tiết, phương tiện di chuyển và diễn đạt mong muốn trong các tình huống đời sống quen thuộc.',
    accent: '#1565C0',
    accentSoft: '#E9F2FC',
    accentDark: '#0D47A1',
  },
  {
    level: 3,
    title: 'HSK 3 — Tự tin giao tiếp',
    subtitle: 'Công việc, du lịch & cảm xúc',
    description:
      'Kể lại sự việc, mô tả trải nghiệm cá nhân, so sánh lựa chọn và tham gia hội thoại dài hơn về học tập, công việc và văn hoá.',
    accent: '#C25E00',
    accentSoft: '#FDF1E5',
    accentDark: '#924600',
  },
  {
    level: 4,
    title: 'HSK 4 — Bày tỏ quan điểm',
    subtitle: 'Thảo luận & lập luận rõ ràng',
    description:
      'Trình bày quan điểm cá nhân, giải thích nguyên nhân – kết quả và đọc hiểu các bài viết ngắn về xã hội, nghề nghiệp và đời sống hiện đại.',
    accent: '#6D3B9E',
    accentSoft: '#F3ECF9',
    accentDark: '#4F2875',
  },
  {
    level: 5,
    title: 'HSK 5 — Diễn đạt lưu loát',
    subtitle: 'Báo chí, chuyên đề & sắc thái',
    description:
      'Sử dụng linh hoạt các cấu trúc nâng cao, phân tích vấn đề xã hội, hiểu bài phát biểu và văn bản báo chí, thương mại tiếng Trung.',
    accent: '#0E7490',
    accentSoft: '#E6F5F8',
    accentDark: '#0B556B',
  },
  {
    level: 6,
    title: 'HSK 6 — Thành thạo & học thuật',
    subtitle: 'Học thuật, văn hoá & tinh tế',
    description:
      'Nắm vững từ vựng trang trọng, thành ngữ điển cố và diễn đạt sắc bén trong các văn bản nghiên cứu, đàm phán và thuyết trình chuyên sâu.',
    accent: '#B92C24',
    accentSoft: '#FBECEB',
    accentDark: '#8C1F19',
  },
];

export function getLevelMeta(level: number): HskLevelMeta {
  return HSK_LEVELS.find((item) => item.level === level) ?? HSK_LEVELS[0];
}
