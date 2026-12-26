import type { Word } from '@/types/content'

export const wordsMO: Word[] = [
  {
    id: 'maintain',
    text: 'maintain',
    phonetic: '/meɪnˈteɪn/',
    meanings: [{ partOfSpeech: 'v.', definition: '保持；维护；保养' }],
    examples: [
      {
        en: 'It is important to maintain a steady pace when learning a language.',
        zh: '学语言时保持稳定的节奏很重要。',
      },
      {
        en: 'The team works hard to maintain high service standards.',
        zh: '团队努力保持高标准的服务。',
      },
    ],
    collocations: ['maintain a balance', 'maintain standards', 'maintain contact'],
    imageUrl: '/images/words/work.jpg',
    sceneIds: [],
  },
  {
    id: 'meeting',
    text: 'meeting',
    phonetic: '/ˈmiːtɪŋ/',
    meanings: [{ partOfSpeech: 'n.', definition: '会议；会面' }],
    examples: [
      {
        en: 'We have a team meeting every Monday morning.',
        zh: '我们每周一上午开团队会议。',
      },
      {
        en: 'Can we move the meeting to Thursday afternoon?',
        zh: '我们能把会议改到周四下午吗？',
      },
    ],
    collocations: ['attend a meeting', 'schedule a meeting', 'team meeting'],
    imageUrl: '/images/words/work.jpg',
    sceneIds: [],
  },
  {
    id: 'menu',
    text: 'menu',
    phonetic: '/ˈmenjuː/',
    meanings: [{ partOfSpeech: 'n.', definition: '菜单；选项菜单' }],
    examples: [
      {
        en: 'Could I see the menu, please?',
        zh: '请给我看一下菜单好吗？',
        sceneId: 'restaurant',
      },
      {
        en: 'Is the seasonal drink on the menu yet?',
        zh: '当季饮品已经上菜单了吗？',
        sceneId: 'coffee-shop',
      },
      {
        en: 'The lunch menu includes a main course and a drink.',
        zh: '午餐菜单包含一份主菜和一杯饮料。',
        sceneId: 'restaurant',
      },
    ],
    collocations: ['see the menu', 'lunch menu', 'on the menu'],
    imageUrl: '/images/scenes/restaurant.jpg',
    sceneIds: ['coffee-shop', 'restaurant'],
  },
  {
    id: 'negotiate',
    text: 'negotiate',
    phonetic: '/nɪˈɡəʊʃieɪt/',
    meanings: [{ partOfSpeech: 'v.', definition: '谈判；协商；顺利通过' }],
    examples: [
      {
        en: 'We need to negotiate the price before signing the contract.',
        zh: '签合同前我们需要协商价格。',
      },
      {
        en: 'She negotiated a later deadline with the client.',
        zh: '她与客户协商了一个更晚的截止日期。',
      },
    ],
    collocations: ['negotiate a price', 'negotiate with', 'negotiate a deal'],
    imageUrl: '/images/words/work.jpg',
    sceneIds: [],
  },
  {
    id: 'opportunity',
    text: 'opportunity',
    phonetic: '/ˌɒpəˈtjuːnəti/',
    meanings: [{ partOfSpeech: 'n.', definition: '机会；时机' }],
    examples: [
      {
        en: 'This project is a good opportunity to practice your English.',
        zh: '这个项目是练习英语的好机会。',
      },
      {
        en: 'Don’t miss the opportunity to ask questions at the end of the talk.',
        zh: '别错过讲座结束时提问的机会。',
      },
    ],
    collocations: ['a great opportunity', 'take the opportunity', 'job opportunity'],
    imageUrl: '/images/words/work.jpg',
    sceneIds: [],
  },
  {
    id: 'order',
    text: 'order',
    phonetic: '/ˈɔːdə(r)/',
    meanings: [
      { partOfSpeech: 'v.', definition: '点（餐）；订购' },
      { partOfSpeech: 'n.', definition: '点单；订单；顺序' },
    ],
    examples: [
      {
        en: 'I’d like to order a medium latte, please.',
        zh: '我想点一杯中杯拿铁。',
        sceneId: 'coffee-shop',
      },
      {
        en: 'Are you ready to order, or would you like a few more minutes?',
        zh: '您准备好点餐了吗，还是再看几分钟？',
        sceneId: 'restaurant',
      },
      {
        en: 'Your order will be ready at the counter in five minutes.',
        zh: '您的点单五分钟后在柜台取。',
        sceneId: 'coffee-shop',
      },
    ],
    collocations: ['place an order', 'order a coffee', 'take an order'],
    imageUrl: '/images/scenes/coffee-shop.jpg',
    sceneIds: ['coffee-shop', 'restaurant'],
  },
]
