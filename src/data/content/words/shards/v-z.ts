import type { Word } from '@/types/content'

export const wordsVZ: Word[] = [
  {
    id: 'vegetarian',
    text: 'vegetarian',
    phonetic: '/ˌvedʒəˈteəriən/',
    meanings: [
      { partOfSpeech: 'n.', definition: '素食者' },
      { partOfSpeech: 'adj.', definition: '素食的' },
    ],
    examples: [
      {
        en: 'Do you have any vegetarian dishes on the menu?',
        zh: '菜单上有素食菜品吗？',
        sceneId: 'restaurant',
      },
      {
        en: 'I’m vegetarian, so I usually ask about the soup base.',
        zh: '我吃素，所以通常会问一下汤底。',
        sceneId: 'restaurant',
      },
      {
        en: 'The restaurant marks vegetarian options with a small leaf.',
        zh: '这家餐厅用小叶子标记素食选项。',
        sceneId: 'restaurant',
      },
    ],
    collocations: ['vegetarian dish', 'vegetarian menu', 'strictly vegetarian'],
    imageUrl: '/images/scenes/restaurant.jpg',
    sceneIds: ['restaurant'],
  },
]
