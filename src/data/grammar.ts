import type { GrammarPoint } from '../types';

export const GRAMMAR_POINTS: GrammarPoint[] = [
  {
    id: 'g1-01',
    level: 1,
    title: 'Câu khẳng định với 是',
    formula: 'Chủ ngữ + 是 + Danh từ',
    explanation:
      '是 dùng để nối chủ ngữ với danh từ, mang nghĩa “là”. Dạng phủ định thêm 不 trước 是 thành 不是.',
    commonMistake:
      'Không dùng 是 trực tiếp trước tính từ kiểu tiếng Việt: sai “她是很漂亮” → đúng “她很漂亮.”',
    examples: [
      {
        hanzi: '我是学生。',
        pinyin: 'Wǒ shì xuésheng.',
        vi: 'Tôi là học sinh.',
      },
      {
        hanzi: '他不是老师。',
        pinyin: 'Tā bú shì lǎoshī.',
        vi: 'Anh ấy không phải là giáo viên.',
      },
    ],
  },
  {
    id: 'g1-02',
    level: 1,
    title: 'Câu hỏi có – không với 吗',
    formula: 'Câu trần thuật + 吗？',
    explanation:
      'Chỉ cần thêm trợ từ 吗 ở cuối câu trần thuật để biến thành câu hỏi có/không mà không cần đổi trật tự từ.',
    commonMistake:
      'Không dùng đồng thời 吗 và đại từ nghi vấn (什么, 谁, 哪儿). Sai: “你叫什么名字吗？” → đúng: “你叫什么名字？”',
    examples: [
      {
        hanzi: '你是越南人吗？',
        pinyin: 'Nǐ shì Yuènánrén ma?',
        vi: 'Bạn là người Việt Nam phải không?',
      },
      {
        hanzi: '今天下雨吗？',
        pinyin: 'Jīntiān xià yǔ ma?',
        vi: 'Hôm nay trời có mưa không?',
      },
    ],
  },
  {
    id: 'g1-03',
    level: 1,
    title: 'Vị trí trạng ngữ thời gian',
    formula: 'Chủ ngữ + Thời gian + Động từ / Thời gian + Chủ ngữ + Động từ',
    explanation:
      'Trong tiếng Trung, từ chỉ thời gian (今天, 明天, 现在, 八点) luôn đứng TRƯỚC động từ, không đặt cuối câu như tiếng Việt.',
    commonMistake:
      'Tránh nói “我去学校明天.” → phải đặt thời gian lên trước: “我明天去学校.”',
    examples: [
      {
        hanzi: '我明天去北京。',
        pinyin: 'Wǒ míngtiān qù Běijīng.',
        vi: 'Ngày mai tôi đi Bắc Kinh.',
      },
      {
        hanzi: '晚上我在家里看书。',
        pinyin: 'Wǎnshang wǒ zài jiālǐ kàn shū.',
        vi: 'Buổi tối tôi đọc sách ở nhà.',
      },
    ],
  },
  {
    id: 'g2-01',
    level: 2,
    title: 'Cấu trúc nguyên nhân – kết quả 因为…所以…',
    formula: '因为 + Nguyên nhân, 所以 + Kết quả',
    explanation:
      'Dùng để liên kết mệnh đề chỉ lý do và kết quả. Có thể dùng cả cặp hoặc chỉ giữ một trong hai từ.',
    commonMistake:
      'Tránh dịch trực tiếp “bởi vì… cho nên…” sai vị trí chủ ngữ khi cùng chủ ngữ: nên đặt chủ ngữ ở đầu mệnh đề 1.',
    examples: [
      {
        hanzi: '因为下雨，所以我们没去公园。',
        pinyin: 'Yīnwèi xià yǔ, suǒyǐ wǒmen méi qù gōngyuán.',
        vi: 'Vì trời mưa nên chúng tôi không ra công viên.',
      },
      {
        hanzi: '他因为很忙，所以忘了吃饭。',
        pinyin: 'Tā yīnwèi hěn máng, suǒyǐ wàng le chīfàn.',
        vi: 'Vì anh ấy rất bận nên quên ăn cơm.',
      },
    ],
  },
  {
    id: 'g2-02',
    level: 2,
    title: 'Cấu trúc nhượng bộ 虽然…但是…',
    formula: '虽然 + A, 但是 + B',
    explanation:
      'Diễn đạt ý “tuy… nhưng…”. Khác với tiếng Anh, trong tiếng Trung dùng cặp 虽然…但是… cùng lúc rất tự nhiên.',
    commonMistake:
      'Không bỏ sót liên từ đối lập ở vế hai (但是/可是/不过), nhất là trong câu dài.',
    examples: [
      {
        hanzi: '虽然汉字有点难，但是很有意思。',
        pinyin: 'Suīrán Hànzì yǒudiǎn nán, dànshì hěn yǒu yìsi.',
        vi: 'Tuy chữ Hán hơi khó nhưng rất thú vị.',
      },
    ],
  },
  {
    id: 'g3-01',
    level: 3,
    title: 'Câu chữ 把 (tác động lên tân ngữ)',
    formula: 'Chủ ngữ + 把 + Tân ngữ + Động từ + Thành phần khác',
    explanation:
      'Nhấn mạnh cách xử lý hoặc sự thay đổi trạng thái của một tân ngữ xác định sau hành động.',
    commonMistake:
      'Sau động từ bắt buộc phải có thành phần bổ sung (了, 完, 干净, 在…). Không nói cụt “我把书看.”',
    examples: [
      {
        hanzi: '请把门打开。',
        pinyin: 'Qǐng bǎ mén dǎkāi.',
        vi: 'Làm ơn mở cửa ra.',
      },
      {
        hanzi: '我把作业做完了。',
        pinyin: 'Wǒ bǎ zuòyè zuò wán le.',
        vi: 'Tôi đã làm xong bài tập rồi.',
      },
    ],
  },
  {
    id: 'g3-02',
    level: 3,
    title: 'So sánh tăng tiến 越来越…',
    formula: 'Chủ ngữ + 越来越 + Tính từ / Động từ tâm lý',
    explanation:
      'Biểu thị mức độ tăng dần theo thời gian, nghĩa là “ngày càng…”.',
    commonMistake:
      'Không thêm phó từ mức độ 很 hoặc 非常 trước tính từ sau 越来越 (sai: “越来越很好”).',
    examples: [
      {
        hanzi: '你的发音越来越标准了。',
        pinyin: 'Nǐ de fāyīn yuèláiyuè biāozhǔn le.',
        vi: 'Phát âm của bạn ngày càng chuẩn rồi.',
      },
    ],
  },
  {
    id: 'g4-01',
    level: 4,
    title: 'Điều kiện đủ 只要…就…',
    formula: '只要 + Điều kiện, 就 + Kết quả',
    explanation:
      'Nghĩa là “chỉ cần… là/thì…”. Nhấn mạnh điều kiện tương đối dễ đạt được để dẫn đến kết quả.',
    commonMistake:
      'Phân biệt với 只有…才… (điều kiện duy nhất, bắt buộc): 只要 đi với 就, 只有 đi với 才.',
    examples: [
      {
        hanzi: '只要坚持练习，就一定能进步。',
        pinyin: 'Zhǐyào jiānchí liànxí, jiù yídìng néng jìnbù.',
        vi: 'Chỉ cần kiên trì luyện tập là nhất định tiến bộ.',
      },
    ],
  },
  {
    id: 'g5-01',
    level: 5,
    title: 'Nhượng bộ giả định 即使…也…',
    formula: '即使 + Giả định, (主语) + 也 + Kết luận không đổi',
    explanation:
      'Dùng cho tình huống giả định “ngay cả khi… thì vẫn…”, khác với 虽然 (sự thật đã/đang xảy ra).',
    commonMistake:
      'Đừng dùng 但是 ở vế hai sau 即使 — bắt buộc ghép với 也 hoặc 还是.',
    examples: [
      {
        hanzi: '即使任务很重，我们也要按时完成。',
        pinyin: 'Jíshǐ rènwu hěn zhòng, wǒmen yě yào ànshí wánchéng.',
        vi: 'Ngay cả khi nhiệm vụ rất nặng, chúng ta vẫn phải hoàn thành đúng hạn.',
      },
    ],
  },
  {
    id: 'g6-01',
    level: 6,
    title: 'Cấu trúc đối chiếu trang trọng 与其…不如…',
    formula: '与其 + Lựa chọn A, 不如 + Lựa chọn B',
    explanation:
      'Thường dùng trong văn viết hoặc thảo luận học thuật: “thay vì A, thà rằng/nên chọn B”.',
    commonMistake:
      'Lựa chọn đáng ưu tiên hơn luôn đặt sau 不如, tránh đảo ngược hai vế.',
    examples: [
      {
        hanzi: '与其反复犹豫，不如立刻付诸行动。',
        pinyin: 'Yǔqí fǎnfù yóuyù, bùrú lìkè fùzhū xíngdòng.',
        vi: 'Thay vì do dự mãi, chi bằng lập tức bắt tay hành động.',
      },
    ],
  },
];
