import type { VocabItem } from '../types';
import { HSK1_VOCAB } from './vocab/hsk1';
import { HSK2_VOCAB } from './vocab/hsk2';
import { HSK3_VOCAB } from './vocab/hsk3';
import { HSK4_VOCAB } from './vocab/hsk4';
import { HSK5_VOCAB } from './vocab/hsk5';
import { HSK6_VOCAB } from './vocab/hsk6';

export const VOCAB_LIST: VocabItem[] = [
  ...HSK1_VOCAB,
  ...HSK2_VOCAB,
  ...HSK3_VOCAB,
  ...HSK4_VOCAB,
  ...HSK5_VOCAB,
  ...HSK6_VOCAB,
];

export {
  HSK1_VOCAB,
  HSK2_VOCAB,
  HSK3_VOCAB,
  HSK4_VOCAB,
  HSK5_VOCAB,
  HSK6_VOCAB,
};
