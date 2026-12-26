import type { Word } from '@/types/content'

export const wordsDF: Word[] = [
  {
    id: 'data',
    text: 'data',
    phonetic: '/ˈdeɪtə/',
    meanings: [{ partOfSpeech: 'n.', definition: '数据；资料' }],
    examples: [
      {
        en: 'The survey data shows that most students review words on their phones.',
        zh: '调查数据显示，大多数学生在手机上复习单词。',
      },
      {
        en: 'We collected data from two hundred coffee shop customers.',
        zh: '我们从两百位咖啡店顾客那里收集了数据。',
      },
    ],
    collocations: ['collect data', 'survey data', 'data analysis'],
    imageUrl: '/images/words/study.jpg',
    sceneIds: [],
  },
  {
    id: 'deadline',
    text: 'deadline',
    phonetic: '/ˈdedlaɪn/',
    meanings: [{ partOfSpeech: 'n.', definition: '截止日期；最后期限' }],
    examples: [
      {
        en: 'The deadline for the first draft is next Monday.',
        zh: '初稿的截止日期是下周一。',
      },
      {
        en: 'I worked late to meet the deadline for the client proposal.',
        zh: '为了赶上客户提案的截止时间，我加班到很晚。',
      },
    ],
    collocations: ['meet a deadline', 'miss a deadline', 'tight deadline'],
    imageUrl: '/images/words/work.jpg',
    sceneIds: [],
  },
  {
    id: 'delegate',
    text: 'delegate',
    phonetic: '/ˈdelɪɡeɪt/',
    meanings: [{ partOfSpeech: 'v.', definition: '委派；授权；把（任务）交给他人负责' }],
    examples: [
      {
        en: 'A good manager knows how to delegate small tasks.',
        zh: '优秀的管理者懂得如何分派小事。',
      },
      {
        en: 'She delegated the travel arrangements to her assistant.',
        zh: '她把出行安排交给了助理负责。',
      },
    ],
    collocations: ['delegate tasks', 'delegate to', 'learn to delegate'],
    imageUrl: '/images/words/work.jpg',
    sceneIds: [],
  },
  {
    id: 'delay',
    text: 'delay',
    phonetic: '/dɪˈleɪ/',
    meanings: [
      { partOfSpeech: 'n.', definition: '延误；延迟' },
      { partOfSpeech: 'v.', definition: '推迟；耽误' },
    ],
    examples: [
      {
        en: 'The airline announced a two-hour delay because of heavy rain.',
        zh: '航空公司因大雨宣布延误两小时。',
        sceneId: 'airport',
      },
      {
        en: 'Our flight was delayed, so we missed the last train.',
        zh: '我们的航班延误了，因此错过了末班火车。',
        sceneId: 'airport',
      },
      {
        en: 'Sorry for the delay; your coffee will be ready in two minutes.',
        zh: '抱歉让您久等了，您的咖啡两分钟后就好。',
        sceneId: 'coffee-shop',
      },
    ],
    collocations: ['flight delay', 'without delay', 'cause a delay'],
    imageUrl: '/images/scenes/airport.jpg',
    sceneIds: ['airport', 'coffee-shop'],
  },
  {
    id: 'departure',
    text: 'departure',
    phonetic: '/dɪˈpɑːtʃə(r)/',
    meanings: [{ partOfSpeech: 'n.', definition: '出发；离开；离港' }],
    examples: [
      {
        en: 'Please arrive at the airport two hours before departure.',
        zh: '请在起飞前两小时到达机场。',
        sceneId: 'airport',
      },
      {
        en: 'The departure gate has changed from 12 to 14.',
        zh: '登机口从 12 号改到了 14 号。',
        sceneId: 'airport',
      },
      {
        en: 'Check the departure board for the latest flight information.',
        zh: '请查看出发信息屏了解最新航班信息。',
        sceneId: 'airport',
      },
    ],
    collocations: ['departure time', 'departure gate', 'departure board'],
    imageUrl: '/images/scenes/airport.jpg',
    sceneIds: ['airport'],
  },
  {
    id: 'dessert',
    text: 'dessert',
    phonetic: '/dɪˈzɜːt/',
    meanings: [{ partOfSpeech: 'n.', definition: '甜品；甜点' }],
    examples: [
      {
        en: 'Would you like to see the dessert menu?',
        zh: '您想看甜品菜单吗？',
        sceneId: 'restaurant',
      },
      {
        en: 'We shared a chocolate dessert after dinner.',
        zh: '晚饭后我们分享了一份巧克力甜品。',
        sceneId: 'restaurant',
      },
      {
        en: 'The dessert of the day is homemade apple pie.',
        zh: '今日甜点是自制苹果派。',
        sceneId: 'restaurant',
      },
    ],
    collocations: ['dessert menu', 'have dessert', 'dessert of the day'],
    imageUrl: '/images/scenes/restaurant.jpg',
    sceneIds: ['restaurant'],
  },
  {
    id: 'destination',
    text: 'destination',
    phonetic: '/ˌdestɪˈneɪʃn/',
    meanings: [{ partOfSpeech: 'n.', definition: '目的地；终点' }],
    examples: [
      {
        en: 'Please tell the driver your destination before you get in.',
        zh: '上车前请告诉司机您的目的地。',
      },
      {
        en: 'After a long flight, we finally arrived at our destination.',
        zh: '经过长途飞行，我们终于到达了目的地。',
        sceneId: 'airport',
      },
      {
        en: 'Our destination is London, and the flight takes about ten hours.',
        zh: '我们的目的地是伦敦，飞行大约需要十个小时。',
        sceneId: 'airport',
      },
    ],
    collocations: ['final destination', 'popular destination', 'arrive at a destination'],
    imageUrl: '/images/scenes/airport.jpg',
    sceneIds: ['airport'],
  },
  {
    id: 'diverse',
    text: 'diverse',
    phonetic: '/daɪˈvɜːs/',
    meanings: [{ partOfSpeech: 'adj.', definition: '多样的；不同的' }],
    examples: [
      {
        en: 'The city has a diverse food scene with dishes from around the world.',
        zh: '这座城市的美食非常多元，有来自世界各地的菜肴。',
      },
      {
        en: 'Our team comes from diverse backgrounds and shares different ideas.',
        zh: '我们的团队背景多元，能分享不同的想法。',
      },
    ],
    collocations: ['diverse culture', 'diverse range', 'culturally diverse'],
    imageUrl: '/images/words/daily-life.jpg',
    sceneIds: [],
  },
  {
    id: 'efficient',
    text: 'efficient',
    phonetic: '/ɪˈfɪʃnt/',
    meanings: [{ partOfSpeech: 'adj.', definition: '高效的；有效率的' }],
    examples: [
      {
        en: 'A clear checklist makes the morning routine more efficient.',
        zh: '清晰的清单能让早晨的安排更高效。',
      },
      {
        en: 'The new booking system is faster and more efficient than the old one.',
        zh: '新的预订系统比旧系统更快、更高效。',
      },
    ],
    collocations: ['highly efficient', 'energy-efficient', 'efficient way'],
    imageUrl: '/images/words/work.jpg',
    sceneIds: [],
  },
  {
    id: 'emphasize',
    text: 'emphasize',
    phonetic: '/ˈemfəsaɪz/',
    meanings: [{ partOfSpeech: 'v.', definition: '强调；着重' }],
    examples: [
      {
        en: 'The teacher emphasized the difference between the two past tenses.',
        zh: '老师强调了两种过去时态的区别。',
      },
      {
        en: 'The report emphasizes the importance of daily review.',
        zh: '报告强调了每日复习的重要性。',
      },
    ],
    collocations: ['emphasize the importance of', 'strongly emphasize', 'emphasize that'],
    imageUrl: '/images/words/study.jpg',
    sceneIds: [],
  },
  {
    id: 'environment',
    text: 'environment',
    phonetic: '/ɪnˈvaɪrənmənt/',
    meanings: [{ partOfSpeech: 'n.', definition: '环境；自然环境' }],
    examples: [
      {
        en: 'Small habits like bringing your own cup help protect the environment.',
        zh: '自带杯子这样的小习惯有助于保护环境。',
      },
      {
        en: 'A quiet environment makes it easier to focus on vocabulary practice.',
        zh: '安静的环境让人更容易专注练习词汇。',
      },
    ],
    collocations: ['protect the environment', 'working environment', 'natural environment'],
    imageUrl: '/images/words/daily-life.jpg',
    sceneIds: [],
  },
  {
    id: 'essential',
    text: 'essential',
    phonetic: '/ɪˈsenʃl/',
    meanings: [
      { partOfSpeech: 'adj.', definition: '必不可少的；极其重要的' },
      { partOfSpeech: 'n.', definition: '必需品；要素' },
    ],
    examples: [
      {
        en: 'Listening practice is essential for speaking naturally.',
        zh: '听力练习对自然口语表达必不可少。',
      },
      {
        en: 'Water and a good dictionary are essentials for a long study session.',
        zh: '水和一本好词典是长时间学习的必需品。',
      },
    ],
    collocations: ['be essential for', 'essential skills', 'daily essentials'],
    imageUrl: '/images/words/study.jpg',
    sceneIds: [],
  },
  {
    id: 'evidence',
    text: 'evidence',
    phonetic: '/ˈevɪdəns/',
    meanings: [{ partOfSpeech: 'n.', definition: '证据；迹象' }],
    examples: [
      {
        en: 'There is strong evidence that sleep helps memory.',
        zh: '有充分证据表明睡眠有助于记忆。',
      },
      {
        en: 'Please support your opinion with examples or evidence from the article.',
        zh: '请用文章中的例子或证据支持你的观点。',
      },
    ],
    collocations: ['strong evidence', 'provide evidence', 'scientific evidence'],
    imageUrl: '/images/words/study.jpg',
    sceneIds: [],
  },
  {
    id: 'feedback',
    text: 'feedback',
    phonetic: '/ˈfiːdbæk/',
    meanings: [{ partOfSpeech: 'n.', definition: '反馈意见；反馈' }],
    examples: [
      {
        en: 'Thanks for your feedback on the first draft of the report.',
        zh: '感谢你对报告初稿的反馈。',
      },
      {
        en: 'Good feedback points out what works and what needs improvement.',
        zh: '好的反馈既有肯定，也指出需要改进的地方。',
      },
    ],
    collocations: ['give feedback', 'receive feedback', 'constructive feedback'],
    imageUrl: '/images/words/work.jpg',
    sceneIds: [],
  },
  {
    id: 'flavor',
    text: 'flavor',
    phonetic: '/ˈfleɪvə(r)/',
    meanings: [{ partOfSpeech: 'n.', definition: '味道；风味；特色' }],
    examples: [
      {
        en: 'What flavor is the syrup in today’s latte?',
        zh: '今天拿铁里的糖浆是什么口味的？',
        sceneId: 'coffee-shop',
      },
      {
        en: 'This soup has a mild flavor with a little ginger.',
        zh: '这道汤味道清淡，带一点姜味。',
        sceneId: 'restaurant',
      },
      {
        en: 'The shop offers seasonal flavors such as pumpkin and chestnut.',
        zh: '这家店提供南瓜、栗子等应季风味。',
        sceneId: 'coffee-shop',
      },
    ],
    collocations: ['rich flavor', 'flavor of the day', 'natural flavor'],
    imageUrl: '/images/scenes/coffee-shop.jpg',
    sceneIds: ['coffee-shop', 'restaurant'],
  },
  {
    id: 'flight',
    text: 'flight',
    phonetic: '/flaɪt/',
    meanings: [{ partOfSpeech: 'n.', definition: '航班；飞行' }],
    examples: [
      {
        en: 'I’d like to book a direct flight to Sydney.',
        zh: '我想订一张飞往悉尼的直飞航班。',
        sceneId: 'airport',
      },
      {
        en: 'Our flight leaves at 9:30 and arrives at noon.',
        zh: '我们的航班九点半起飞，中午到达。',
        sceneId: 'airport',
      },
      {
        en: 'Please check the flight number on your boarding pass.',
        zh: '请核对登机牌上的航班号。',
        sceneId: 'airport',
      },
    ],
    collocations: ['book a flight', 'direct flight', 'catch a flight'],
    imageUrl: '/images/scenes/airport.jpg',
    sceneIds: ['airport'],
  },
]
