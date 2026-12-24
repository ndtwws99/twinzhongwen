import type { HskLevel, VocabItem } from '../../types';

export function v(
  id: string,
  level: HskLevel,
  hanzi: string,
  pinyin: string,
  meaning: string,
  hanViet: string,
  partOfSpeech: string,
  exampleZh: string,
  examplePinyin: string,
  exampleVi: string,
): VocabItem {
  return {
    id,
    level,
    hanzi,
    pinyin,
    meaning,
    hanViet,
    partOfSpeech,
    exampleZh,
    examplePinyin,
    exampleVi,
  };
}
