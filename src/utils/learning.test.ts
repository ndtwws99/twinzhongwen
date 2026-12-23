import test from 'node:test';
import assert from 'node:assert/strict';
import {
  applyStudyXp,
  calculateDailyPercent,
  chunkVocabulary,
  createInitialProgress,
  filterVocabulary,
  generateQuizQuestions,
  scorePronunciation,
  scoreQuiz,
} from './learning';
import type { VocabItem } from '../types';

const sampleVocab: VocabItem[] = [
  {
    id: 'h1-1',
    level: 1,
    hanzi: '你好',
    pinyin: 'nǐ hǎo',
    meaning: 'xin chào',
    hanViet: 'nhĩ hảo',
    partOfSpeech: 'cụm từ',
    exampleZh: '你好！请问你叫什么名字？',
    examplePinyin: 'Nǐ hǎo! Qǐngwèn nǐ jiào shénme míngzi?',
    exampleVi: 'Xin chào! Cho hỏi bạn tên là gì?',
  },
  {
    id: 'h1-2',
    level: 1,
    hanzi: '谢谢',
    pinyin: 'xièxie',
    meaning: 'cảm ơn',
    hanViet: 'tạ tạ',
    partOfSpeech: 'động từ',
    exampleZh: '谢谢你的帮助。',
    examplePinyin: 'Xièxie nǐ de bāngzhù.',
    exampleVi: 'Cảm ơn sự giúp đỡ của bạn.',
  },
  {
    id: 'h1-3',
    level: 1,
    hanzi: '学生',
    pinyin: 'xuéshēng',
    meaning: 'học sinh, sinh viên',
    hanViet: 'học sinh',
    partOfSpeech: 'danh từ',
    exampleZh: '我是大学学生。',
    examplePinyin: 'Wǒ shì dàxué xuéshēng.',
    exampleVi: 'Tôi là sinh viên đại học.',
  },
  {
    id: 'h1-4',
    level: 1,
    hanzi: '老师',
    pinyin: 'lǎoshī',
    meaning: 'giáo viên',
    hanViet: 'lão sư',
    partOfSpeech: 'danh từ',
    exampleZh: '她是我的汉语老师。',
    examplePinyin: 'Tā shì wǒ de Hànyǔ lǎoshī.',
    exampleVi: 'Cô ấy là giáo viên tiếng Trung của tôi.',
  },
  {
    id: 'h2-1',
    level: 2,
    hanzi: '帮助',
    pinyin: 'bāngzhù',
    meaning: 'giúp đỡ',
    hanViet: 'bang trợ',
    partOfSpeech: 'động từ',
    exampleZh: '请帮助我一下。',
    examplePinyin: 'Qǐng bāngzhù wǒ yíxià.',
    exampleVi: 'Làm ơn giúp tôi một chút.',
  },
];

test('applyStudyXp increments XP, daily XP, and consecutive streak', () => {
  const day1 = createInitialProgress('2026-12-20');
  const afterDay1 = applyStudyXp(day1, 10, '2026-12-20');
  assert.equal(afterDay1.xp, 10);
  assert.equal(afterDay1.dailyXp, 10);
  assert.equal(afterDay1.streak, 1);

  const afterDay2 = applyStudyXp(afterDay1, 5, '2026-12-21');
  assert.equal(afterDay2.xp, 15);
  assert.equal(afterDay2.dailyXp, 5);
  assert.equal(afterDay2.streak, 2);

  const afterGap = applyStudyXp(afterDay2, 4, '2026-12-25');
  assert.equal(afterGap.xp, 19);
  assert.equal(afterGap.dailyXp, 4);
  assert.equal(afterGap.streak, 1);
  assert.equal(calculateDailyPercent(afterGap), 20);
});

test('filterVocabulary filters by level, mastered status, and accent-insensitive query', () => {
  const mastered = new Set(['h1-2']);
  const byLevel = filterVocabulary(sampleVocab, { level: 1, masteredIds: mastered });
  assert.equal(byLevel.length, 4);

  const unmastered = filterVocabulary(sampleVocab, {
    level: 1,
    status: 'unmastered',
    masteredIds: mastered,
  });
  assert.equal(unmastered.length, 3);

  const searchVi = filterVocabulary(sampleVocab, {
    search: 'giao vien',
    masteredIds: mastered,
  });
  assert.equal(searchVi.length, 1);
  assert.equal(searchVi[0].hanzi, '老师');

  const searchPinyin = filterVocabulary(sampleVocab, {
    search: 'ni hao',
    masteredIds: mastered,
  });
  assert.equal(searchPinyin.length, 1);
  assert.equal(searchPinyin[0].id, 'h1-1');

  const chunks = chunkVocabulary(sampleVocab, 2);
  assert.equal(chunks.length, 3);
  assert.equal(chunks[0].length, 2);
  assert.equal(chunks[2].length, 1);
});

test('scorePronunciation matches characters accurately and ignores punctuation', () => {
  const exact = scorePronunciation('你好，我是学生。', '你好我是学生');
  assert.equal(exact.score, 100);
  assert.equal(exact.levelLabel, 'Xuất sắc');
  assert.equal(exact.matchedCount, 6);

  const partial = scorePronunciation('我是汉语老师', '我是英语老师');
  assert.equal(partial.matchedCount, 5);
  assert.equal(partial.chars[2].matched, false);
  assert.equal(partial.score >= 70 && partial.score < 95, true);

  const empty = scorePronunciation('你好', '');
  assert.equal(empty.score, 0);
  assert.equal(empty.levelLabel, 'Thử lại');
});

test('generateQuizQuestions produces 3 mixed types and scoreQuiz computes pass threshold', () => {
  let seed = 42;
  const rng = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };

  const level1Pool = sampleVocab.filter((item) => item.level === 1);
  const questions = generateQuizQuestions(level1Pool, 4, rng);
  assert.equal(questions.length, 4);
  assert.equal(questions[0].type, 'zh-to-vi');
  assert.equal(questions[1].type, 'zh-to-pinyin');
  assert.equal(questions[2].type, 'audio-to-zh');
  assert.equal(questions[0].options.length, 4);

  const allCorrectAnswers: Record<string, string> = {};
  for (const q of questions) {
    const right = q.options.find((opt) => opt.isCorrect);
    assert.ok(right);
    allCorrectAnswers[q.id] = right.id;
  }

  const perfect = scoreQuiz(questions, allCorrectAnswers);
  assert.equal(perfect.percent, 100);
  assert.equal(perfect.earnedXp, 20);
  assert.equal(perfect.passed, true);

  const halfAnswers: Record<string, string> = {};
  questions.forEach((q, idx) => {
    const opt = q.options.find((o) => (idx < 2 ? o.isCorrect : !o.isCorrect));
    if (opt) halfAnswers[q.id] = opt.id;
  });
  const half = scoreQuiz(questions, halfAnswers);
  assert.equal(half.percent, 50);
  assert.equal(half.passed, false);
});
