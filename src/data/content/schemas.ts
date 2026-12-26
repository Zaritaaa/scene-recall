import { z } from 'zod'
import { SCENE_CATEGORY_IDS } from '@/types/content'

export const contentIdSchema = z
  .string()
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'id 只能由小写字母、数字和连字符组成')

const wordExampleSchema = z.object({
  en: z.string().min(1),
  zh: z.string().min(1),
  sceneId: contentIdSchema.optional(),
})

export const wordSchema = z.object({
  id: contentIdSchema,
  text: z.string().min(1),
  phonetic: z.string().min(1),
  meanings: z
    .array(
      z.object({
        partOfSpeech: z.string().min(1),
        definition: z.string().min(1),
        englishDefinition: z.string().min(1).optional(),
      }),
    )
    .min(1),
  examples: z.array(wordExampleSchema).min(2),
  collocations: z.array(z.string().min(1)).min(2),
  imageUrl: z.string().min(1),
  sceneIds: z.array(contentIdSchema),
  audioUrl: z.string().min(1).optional(),
  tags: z.array(z.string().min(1)).optional(),
})

export const wordbookSchema = z.object({
  id: contentIdSchema,
  name: z.string().min(1),
  description: z.string().min(1),
  wordIds: z.array(contentIdSchema).min(1),
})

export const sceneSchema = z.object({
  id: contentIdSchema,
  categoryId: z.enum(SCENE_CATEGORY_IDS),
  name: z.string().min(1),
  nameZh: z.string().min(1),
  description: z.string().min(1),
  coverImage: z.string().min(1).optional(),
  themeColor: z.string().min(1).optional(),
  order: z.number().int().min(1),
  status: z.enum(['available', 'coming_soon']),
  unitIds: z.array(contentIdSchema),
})

const unitIntroSchema = z.object({
  title: z.string().min(1),
  image: z.string().min(1).optional(),
  roles: z
    .array(
      z.object({
        name: z.string().min(1),
        identity: z.string().min(1),
      }),
    )
    .min(1),
  background: z.string().min(1),
  objective: z.string().min(1),
})

const unitWordSchema = z.object({
  wordId: contentIdSchema,
  sense: z.string().min(1),
  example: wordExampleSchema,
})

const unitPhraseSchema = z.object({
  en: z.string().min(1),
  zh: z.string().min(1),
  usage: z.string().min(1),
  exampleEn: z.string().min(1).optional(),
  exampleZh: z.string().min(1).optional(),
})

const unitSentenceSchema = z.object({
  en: z.string().min(1),
  zh: z.string().min(1),
  context: z.string().min(1),
})

const simulationTurnSchema = z.object({
  speaker: z.string().min(1),
  text: z.string().min(1),
  zh: z.string().min(1).optional(),
  audioUrl: z.string().min(1).optional(),
})

const simulationQuestionSchema = z.object({
  kind: z.enum(['choice', 'fill']),
  prompt: z.string().min(1),
  options: z.array(z.string().min(1)).min(2).optional(),
  answer: z.string().min(1),
  acceptedAnswers: z.array(z.string().min(1)).optional(),
  explanation: z.string().min(1).optional(),
})

const simulationRoundSchema = z.object({
  id: contentIdSchema,
  listenFirst: z.boolean().optional(),
  turns: z.array(simulationTurnSchema).min(1),
  question: simulationQuestionSchema,
  relatedWordIds: z.array(contentIdSchema).optional(),
})

export const sceneUnitSchema = z.object({
  id: contentIdSchema,
  sceneId: contentIdSchema,
  order: z.number().int().min(1),
  title: z.string().min(1),
  titleZh: z.string().min(1).optional(),
  intro: unitIntroSchema,
  words: z.array(unitWordSchema).min(1),
  phrases: z.array(unitPhraseSchema).min(1),
  sentences: z.array(unitSentenceSchema).min(1),
  simulation: z.object({
    title: z.string().min(1),
    rounds: z.array(simulationRoundSchema).min(1),
  }),
})
