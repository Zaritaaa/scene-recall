import type { Word } from '@/types/content'
import { wordsAC } from './shards/a-c'
import { wordsDF } from './shards/d-f'
import { wordsGL } from './shards/g-l'
import { wordsMO } from './shards/m-o'
import { wordsPR } from './shards/p-r'
import { wordsSU } from './shards/s-u'
import { wordsVZ } from './shards/v-z'

/** 全站共享词典（按字母分片，这里作为统一聚合入口；同一单词全局只定义一次） */
export const words: Word[] = [
  ...wordsAC,
  ...wordsDF,
  ...wordsGL,
  ...wordsMO,
  ...wordsPR,
  ...wordsSU,
  ...wordsVZ,
]
