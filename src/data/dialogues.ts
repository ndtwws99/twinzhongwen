import type { DialogueLesson } from '../types';

export const DIALOGUE_LESSONS: DialogueLesson[] = [
  {
    id: 'd1-01',
    level: 1,
    title: 'Làm quen ở lớp tiếng Trung',
    context: 'Hai học viên mới gặp nhau trước buổi học đầu tiên.',
    lines: [
      {
        speaker: 'Lan',
        hanzi: '你好！请问你叫什么名字？',
        pinyin: 'Nǐ hǎo! Qǐngwèn nǐ jiào shénme míngzi?',
        vi: 'Xin chào! Cho hỏi bạn tên là gì?',
      },
      {
        speaker: 'Minh',
        hanzi: '你好！我叫阿明。你是越南人吗？',
        pinyin: 'Nǐ hǎo! Wǒ jiào Āmíng. Nǐ shì Yuènánrén ma?',
        vi: 'Chào bạn! Tôi tên là Minh. Bạn là người Việt Nam à?',
      },
      {
        speaker: 'Lan',
        hanzi: '是的，我是越南学生。很高兴认识你！',
        pinyin: 'Shì de, wǒ shì Yuènán xuésheng. Hěn gāoxìng rènshi nǐ!',
        vi: 'Đúng rồi, tôi là sinh viên Việt Nam. Rất vui được quen bạn!',
      },
      {
        speaker: 'Minh',
        hanzi: '我也很高兴认识你。我们一起学习汉语吧！',
        pinyin: 'Wǒ yě hěn gāoxìng rènshi nǐ. Wǒmen yìqǐ xuéxí Hànyǔ ba!',
        vi: 'Tôi cũng rất vui được quen bạn. Chúng ta cùng học tiếng Trung nhé!',
      },
    ],
  },
  {
    id: 'd1-02',
    level: 1,
    title: 'Gọi món ở quán trà',
    context: 'Mua đồ uống và hỏi giá tại một quán nhỏ.',
    lines: [
      {
        speaker: 'Nhân viên',
        hanzi: '欢迎光临！请问您想喝什么？',
        pinyin: 'Huānyíng guānglín! Qǐngwèn nín xiǎng hē shénme?',
        vi: 'Kính chào quý khách! Xin hỏi bạn muốn uống gì?',
      },
      {
        speaker: 'Khách',
        hanzi: '我想喝一杯热茶。多少钱？',
        pinyin: 'Wǒ xiǎng hē yì bēi rè chá. Duōshao qián?',
        vi: 'Tôi muốn uống một cốc trà nóng. Bao nhiêu tiền vậy?',
      },
      {
        speaker: 'Nhân viên',
        hanzi: '十五块。还需要别的东西吗？',
        pinyin: 'Shíwǔ kuài. Hái xūyào bié de dōngxi ma?',
        vi: '15 tệ ạ. Bạn có cần thêm gì khác không?',
      },
      {
        speaker: 'Khách',
        hanzi: '不用了，谢谢！',
        pinyin: 'Bú yòng le, xièxie!',
        vi: 'Không cần nữa, cảm ơn nhé!',
      },
    ],
  },
  {
    id: 'd2-01',
    level: 2,
    title: 'Hẹn cuối tuần đi công viên',
    context: 'Hai người bạn bàn kế hoạch cuối tuần.',
    lines: [
      {
        speaker: 'Hà',
        hanzi: '你这个周末有时间吗？',
        pinyin: 'Nǐ zhège zhōumò yǒu shíjiān ma?',
        vi: 'Cuối tuần này bạn có thời gian không?',
      },
      {
        speaker: 'Tuấn',
        hanzi: '星期六有点忙，星期天有空。怎么了？',
        pinyin: 'Xīngqīliù yǒudiǎn máng, xīngqītiān yǒukòng. Zěnme le?',
        vi: 'Thứ bảy hơi bận, chủ nhật thì rảnh. Có chuyện gì thế?',
      },
      {
        speaker: 'Hà',
        hanzi: '我想去公园运动，顺便拍照片。',
        pinyin: 'Wǒ xiǎng qù gōngyuán yùndòng, shùnbiàn pāi zhàopiàn.',
        vi: 'Tôi muốn ra công viên tập thể dục, tiện thể chụp ảnh.',
      },
      {
        speaker: 'Tuấn',
        hanzi: '好啊！如果天气好，我们早上八点见。',
        pinyin: 'Hǎo a! Rúguǒ tiānqì hǎo, wǒmen zǎoshang bā diǎn jiàn.',
        vi: 'Hay quá! Nếu thời tiết đẹp, 8 giờ sáng gặp nhau nhé.',
      },
    ],
  },
  {
    id: 'd2-02',
    level: 2,
    title: 'Đón bạn tại sân bay',
    context: 'Trao đổi nhanh qua điện thoại trước giờ đáp.',
    lines: [
      {
        speaker: 'An',
        hanzi: '你到机场了吗？',
        pinyin: 'Nǐ dào jīchǎng le ma?',
        vi: 'Bạn tới sân bay chưa?',
      },
      {
        speaker: 'Lâm',
        hanzi: '刚到。出口人有点多，你在哪儿等我？',
        pinyin: 'Gāng dào. Chūkǒu rén yǒudiǎn duō, nǐ zài nǎr děng wǒ?',
        vi: 'Mới tới rồi. Cửa ra hơi đông người, bạn đợi tôi ở đâu?',
      },
      {
        speaker: 'An',
        hanzi: '我在咖啡店旁边，穿着蓝色的衣服。',
        pinyin: 'Wǒ zài kāfēidiàn pángbiān, chuānzhe lánse de yīfu.',
        vi: 'Tôi ở cạnh quán cà phê, mặc áo màu xanh dương.',
      },
      {
        speaker: 'Lâm',
        hanzi: '太好了，我马上就过去！',
        pinyin: 'Tài hǎo le, wǒ mǎshàng jiù guòqù!',
        vi: 'Tuyệt quá, tôi qua ngay đây!',
      },
    ],
  },
  {
    id: 'd3-01',
    level: 3,
    title: 'Thay đổi thói quen học tập',
    context: 'Chia sẻ kinh nghiệm luyện nghe nói tiếng Trung.',
    lines: [
      {
        speaker: 'Mai',
        hanzi: '你最近汉语口语提高得真快！',
        pinyin: 'Nǐ zuìjìn Hànyǔ kǒuyǔ tígāo de zhēn kuài!',
        vi: 'Gần đây kỹ năng nói tiếng Trung của bạn tiến bộ nhanh thật!',
      },
      {
        speaker: 'Huy',
        hanzi: '我改变了自己的学习习惯，每天都跟读二十分钟。',
        pinyin: 'Wǒ gǎibiàn le zìjǐ de xuéxí xíguàn, měitiān dōu gēndú èrshí fēnzhōng.',
        vi: 'Tôi thay đổi thói quen học, mỗi ngày đều đọc đuổi theo 20 phút.',
      },
      {
        speaker: 'Mai',
        hanzi: '遇到不会读的句子怎么办呢？',
        pinyin: 'Yùdào búhuì dú de jùzi zěnme bàn ne?',
        vi: 'Gặp câu không biết đọc thì làm thế nào?',
      },
      {
        speaker: 'Huy',
        hanzi: '我会先听慢速音频，再认真练习几遍。',
        pinyin: 'Wǒ huì xiān tīng mànsù yīnpín, zài rènzhēn liànxí jǐ biàn.',
        vi: 'Tôi sẽ nghe bản âm thanh chậm trước, rồi luyện kỹ lại vài lần.',
      },
    ],
  },
  {
    id: 'd4-01',
    level: 4,
    title: 'Sắp xếp công việc hiệu quả',
    context: 'Hai đồng nghiệp trao đổi trước buổi họp nhóm.',
    lines: [
      {
        speaker: 'Thảo',
        hanzi: '这个项目的时间有点紧，我们怎么安排比较好？',
        pinyin: 'Zhège xiàngmù de shíjiān yǒudiǎn jǐn, wǒmen zěnme ānpái bǐjiào hǎo?',
        vi: 'Thời gian dự án này hơi gấp, chúng ta sắp xếp thế nào cho ổn?',
      },
      {
        speaker: 'Đức',
        hanzi: '我建议先列出最重要的任务，再分工合作。',
        pinyin: 'Wǒ jiànyì xiān lièchū zuì zhòngyào de rènwu, zài fēngōng hézuò.',
        vi: 'Tôi đề xuất liệt kê việc quan trọng nhất trước, rồi phân công phối hợp.',
      },
      {
        speaker: 'Thảo',
        hanzi: '有道理。只要保持沟通，效率肯定会提高。',
        pinyin: 'Yǒu dàolǐ. Zhǐyào bǎochí gōutōng, xiàolǜ kěndìng huì tígāo.',
        vi: 'Hợp lý đấy. Chỉ cần giữ trao đổi liên tục thì hiệu suất chắc chắn tăng.',
      },
    ],
  },
  {
    id: 'd5-01',
    level: 5,
    title: 'Cân bằng công việc và cuộc sống',
    context: 'Buổi trò chuyện chuyên đề về xu hướng làm việc linh hoạt.',
    lines: [
      {
        speaker: 'Ngọc',
        hanzi: '近年来，远程办公似乎成为了一种普遍趋势。',
        pinyin: 'Jìnnián lái, yuǎnchéng bàngōng sìhū chéngwéi le yì zhǒng pǔbiàn qūshì.',
        vi: 'Những năm gần đây, làm việc từ xa dường như trở thành xu hướng phổ biến.',
      },
      {
        speaker: 'Quân',
        hanzi: '确实如此，但前提是团队成员要懂得平衡工作与生活。',
        pinyin: 'Quèshí rúcǐ, dàn qiántí shì tuánduì chéngyuán yào dǒngde pínghéng gōngzuò yǔ shēnghuó.',
        vi: 'Đúng vậy, nhưng tiền đề là mọi thành viên cần biết cân bằng công việc và đời sống.',
      },
      {
        speaker: 'Ngọc',
        hanzi: '你说的没错，这方面细节管理非常关键。',
        pinyin: 'Nǐ shuō de méicuò, zhè fāngmiàn xìjié guǎnlǐ fēicháng guānjiàn.',
        vi: 'Bạn nói đúng, khâu quản lý chi tiết ở phương diện này cực kỳ then chốt.',
      },
    ],
  },
  {
    id: 'd6-01',
    level: 6,
    title: 'Đạt đồng thuận trong hợp tác',
    context: 'Đàm phán kế hoạch phát triển bền vững giữa hai đơn vị.',
    lines: [
      {
        speaker: 'Đại diện A',
        hanzi: '关于可持续发展的方向，我认为双方已经达成初步共识。',
        pinyin: 'Guānyú kě chíxù fāzhǎn de fāngxiàng, wǒ rènwéi shuāngfāng yǐjīng dáchéng chūbù gòngshí.',
        vi: 'Về định hướng phát triển bền vững, tôi cho rằng hai bên đã đạt đồng thuận bước đầu.',
      },
      {
        speaker: 'Đại diện B',
        hanzi: '是的，接下来我们需要统筹各项资源，确保执行严谨。',
        pinyin: 'Shì de, jiēxiàlái wǒmen xūyào tǒngchóu gè xiàng zīyuán, quèbǎo zhíxíng yánjǐn.',
        vi: 'Vâng, tiếp theo chúng ta cần điều phối tổng thể các nguồn lực để đảm bảo thực thi chặt chẽ.',
      },
      {
        speaker: 'Đại diện A',
        hanzi: '只要两方协同合作，相信这个计划一定能产生深远影响。',
        pinyin: 'Zhǐyào liǎng fāng xiétóng hézuò, xiāngxìn zhège jìhuà yídìng néng chǎnshēng shēnyuǎn yǐngxiǎng.',
        vi: 'Chỉ cần hai bên cộng tác đồng bộ, tôi tin kế hoạch này chắc chắn tạo ra tác động sâu rộng.',
      },
    ],
  },
];
