import type { Word } from '@/types/content'

export const wordsGL: Word[] = [
  {
    id: 'hypothesis',
    text: 'hypothesis',
    phonetic: '/haɪˈpɒθəsɪs/',
    meanings: [{ partOfSpeech: 'n.', definition: '假设；假说' }],
    examples: [
      {
        en: 'The experiment was designed to test the hypothesis.',
        zh: '这个实验是为了检验该假设而设计的。',
      },
      {
        en: 'Our initial hypothesis was wrong, but the data helped us find a better answer.',
        zh: '我们最初的假设错了，但数据帮我们找到了更好的答案。',
      },
    ],
    collocations: ['test a hypothesis', 'form a hypothesis', 'support a hypothesis'],
    imageUrl: '/images/words/study.jpg',
    sceneIds: [],
  },
  {
    id: 'improve',
    text: 'improve',
    phonetic: '/ɪmˈpruːv/',
    meanings: [{ partOfSpeech: 'v.', definition: '改善；提高；使更好' }],
    examples: [
      {
        en: 'Reading aloud every day can improve your pronunciation.',
        zh: '每天大声朗读可以改善发音。',
      },
      {
        en: 'I want to improve my listening before the exam.',
        zh: '我想在考试前提高听力。',
      },
    ],
    collocations: ['improve your English', 'improve skills', 'improve significantly'],
    imageUrl: '/images/words/study.jpg',
    sceneIds: [],
  },
  {
    id: 'ingredient',
    text: 'ingredient',
    phonetic: '/ɪnˈɡriːdiənt/',
    meanings: [{ partOfSpeech: 'n.', definition: '食材；原料；要素' }],
    examples: [
      {
        en: 'The main ingredients of this dish are chicken, tomatoes and herbs.',
        zh: '这道菜的主要食材是鸡肉、番茄和香草。',
        sceneId: 'restaurant',
      },
      {
        en: 'Does this pastry contain any dairy ingredients?',
        zh: '这款糕点含有乳制品成分吗？',
        sceneId: 'coffee-shop',
      },
      {
        en: 'Fresh ingredients make a simple salad taste much better.',
        zh: '新鲜食材能让简单的沙拉好吃很多。',
        sceneId: 'restaurant',
      },
    ],
    collocations: ['fresh ingredients', 'main ingredient', 'natural ingredients'],
    imageUrl: '/images/scenes/restaurant.jpg',
    sceneIds: ['restaurant', 'coffee-shop'],
  },
  {
    id: 'innovation',
    text: 'innovation',
    phonetic: '/ˌɪnəˈveɪʃn/',
    meanings: [{ partOfSpeech: 'n.', definition: '创新；革新；新事物' }],
    examples: [
      {
        en: 'The company encourages innovation in its weekly team meetings.',
        zh: '公司在每周团队会议上鼓励创新。',
      },
      {
        en: 'Online learning is an innovation that makes practice more flexible.',
        zh: '在线学习是一项让练习更灵活的创新。',
      },
    ],
    collocations: ['encourage innovation', 'technological innovation', 'drive innovation'],
    imageUrl: '/images/words/work.jpg',
    sceneIds: [],
  },
  {
    id: 'interpret',
    text: 'interpret',
    phonetic: '/ɪnˈtɜːprɪt/',
    meanings: [{ partOfSpeech: 'v.', definition: '解释；理解；口译' }],
    examples: [
      {
        en: 'How do you interpret the main idea of this passage?',
        zh: '你如何理解这篇文章的主旨？',
      },
      {
        en: 'The data can be interpreted in two different ways.',
        zh: '这些数据可以用两种不同方式来解读。',
      },
    ],
    collocations: ['interpret data', 'interpret a text', 'interpret differently'],
    imageUrl: '/images/words/study.jpg',
    sceneIds: [],
  },
  {
    id: 'itinerary',
    text: 'itinerary',
    phonetic: '/aɪˈtɪnərəri/',
    meanings: [{ partOfSpeech: 'n.', definition: '行程；旅行计划' }],
    examples: [
      {
        en: 'Could you print a copy of my travel itinerary?',
        zh: '您能帮我打印一份行程单吗？',
        sceneId: 'airport',
      },
      {
        en: 'Our itinerary includes two days in Rome and three days by the sea.',
        zh: '我们的行程包括罗马两天和海边三天。',
      },
      {
        en: 'The flight change meant we had to update the whole itinerary.',
        zh: '航班变动意味着我们得更新整个行程。',
      },
    ],
    collocations: ['travel itinerary', 'full itinerary', 'plan an itinerary'],
    imageUrl: '/images/scenes/airport.jpg',
    sceneIds: ['airport'],
  },
  {
    id: 'layover',
    text: 'layover',
    phonetic: '/ˈleɪəʊvə(r)/',
    meanings: [{ partOfSpeech: 'n.', definition: '中途停留；转机等待时间' }],
    examples: [
      {
        en: 'We have a three-hour layover in Doha before the next flight.',
        zh: '我们下一班航班前在多哈有三小时中转时间。',
        sceneId: 'airport',
      },
      {
        en: 'A long layover gives you time to rest and grab a meal.',
        zh: '长时间转机让你有时间休息和吃点东西。',
        sceneId: 'airport',
      },
      {
        en: 'If your layover is longer than eight hours, you may get a hotel voucher.',
        zh: '如果转机时间超过八小时，你可能会获得酒店券。',
        sceneId: 'airport',
      },
    ],
    collocations: ['short layover', 'long layover', 'layover in'],
    imageUrl: '/images/scenes/airport.jpg',
    sceneIds: ['airport'],
  },
  {
    id: 'leisure',
    text: 'leisure',
    phonetic: '/ˈleʒə(r)/',
    meanings: [
      { partOfSpeech: 'n.', definition: '闲暇；休闲' },
      { partOfSpeech: 'adj.', definition: '休闲的' },
    ],
    examples: [
      {
        en: 'I read short stories in my leisure time.',
        zh: '我在闲暇时间读短篇故事。',
      },
      {
        en: 'The hotel has a leisure area with books and board games.',
        zh: '酒店有一个配有书籍和桌游的休闲区。',
      },
    ],
    collocations: ['leisure time', 'leisure activities', 'at your leisure'],
    imageUrl: '/images/words/daily-life.jpg',
    sceneIds: [],
  },
  {
    id: 'luggage',
    text: 'luggage',
    phonetic: '/ˈlʌɡɪdʒ/',
    meanings: [{ partOfSpeech: 'n.', definition: '行李（不可数名词）' }],
    examples: [
      {
        en: 'How many pieces of luggage are you checking in?',
        zh: '您要托运几件行李？',
        sceneId: 'airport',
      },
      {
        en: 'Please keep your luggage with you at all times.',
        zh: '请始终看管好您的行李。',
        sceneId: 'airport',
      },
      {
        en: 'Our luggage didn’t arrive, so we reported it at the service desk.',
        zh: '我们的行李没到，所以在服务台做了登记。',
      },
    ],
    collocations: ['hand luggage', 'check in luggage', 'lost luggage'],
    imageUrl: '/images/scenes/airport.jpg',
    sceneIds: ['airport'],
  },
]
