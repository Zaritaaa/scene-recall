import type { Word } from '@/types/content'

export const wordsSU: Word[] = [
  {
    id: 'schedule',
    text: 'schedule',
    phonetic: '/ˈʃedjuːl/',
    meanings: [
      { partOfSpeech: 'n.', definition: '日程安排；时刻表' },
      { partOfSpeech: 'v.', definition: '安排；预定' },
    ],
    examples: [
      {
        en: 'Please check the flight schedule on the screen for any changes.',
        zh: '请查看屏幕上的航班时刻表是否有变动。',
        sceneId: 'airport',
      },
      {
        en: 'My schedule is full tomorrow morning, so let’s meet at two.',
        zh: '我明天上午日程排满了，我们两点见吧。',
      },
      {
        en: 'The meeting is scheduled for 10 a.m. in Room 3.',
        zh: '会议安排在上午十点，三号会议室。',
      },
    ],
    collocations: ['flight schedule', 'busy schedule', 'on schedule'],
    imageUrl: '/images/scenes/airport.jpg',
    sceneIds: ['airport'],
  },
  {
    id: 'significant',
    text: 'significant',
    phonetic: '/sɪɡˈnɪfɪkənt/',
    meanings: [{ partOfSpeech: 'adj.', definition: '重要的；显著的；相当大的' }],
    examples: [
      {
        en: 'Small daily practice can bring significant progress over a year.',
        zh: '每天少量练习，一年下来会带来显著进步。',
      },
      {
        en: 'The survey found a significant difference between the two groups.',
        zh: '调查发现两组之间存在显著差异。',
      },
    ],
    collocations: ['significant progress', 'significant difference', 'significant change'],
    imageUrl: '/images/words/study.jpg',
    sceneIds: [],
  },
  {
    id: 'snack',
    text: 'snack',
    phonetic: '/snæk/',
    meanings: [
      { partOfSpeech: 'n.', definition: '零食；小吃；点心' },
      { partOfSpeech: 'v.', definition: '吃零食' },
    ],
    examples: [
      {
        en: 'I usually grab a quick snack between classes.',
        zh: '我常在课间随便吃点点心。',
      },
      {
        en: 'The coffee shop offers a light afternoon snack set.',
        zh: '这家咖啡店提供轻量的下午茶点心套餐。',
        sceneId: 'coffee-shop',
      },
      {
        en: 'We stopped for a snack before boarding the train.',
        zh: '上火车前我们停下来吃了点小吃。',
      },
    ],
    collocations: ['afternoon snack', 'quick snack', 'healthy snack'],
    imageUrl: '/images/scenes/coffee-shop.jpg',
    sceneIds: ['coffee-shop'],
  },
  {
    id: 'specialty',
    text: 'specialty',
    phonetic: '/ˈspeʃəlti/',
    meanings: [{ partOfSpeech: 'n.', definition: '招牌菜；特产；专长' }],
    examples: [
      {
        en: 'What is the specialty of this restaurant?',
        zh: '这家餐厅的招牌菜是什么？',
        sceneId: 'restaurant',
      },
      {
        en: 'Our chef’s specialty is slow-cooked lamb with herbs.',
        zh: '我们主厨的招牌菜是香草慢炖羊肉。',
        sceneId: 'restaurant',
      },
      {
        en: 'The shop is known for its specialty coffee and handmade cakes.',
        zh: '这家店以特色咖啡和手工蛋糕闻名。',
      },
    ],
    collocations: ['house specialty', 'local specialty', 'specialty coffee'],
    imageUrl: '/images/scenes/restaurant.jpg',
    sceneIds: ['restaurant'],
  },
  {
    id: 'strategy',
    text: 'strategy',
    phonetic: '/ˈstrætədʒi/',
    meanings: [{ partOfSpeech: 'n.', definition: '策略；战略' }],
    examples: [
      {
        en: 'Our team needs a clear strategy for the next product launch.',
        zh: '我们团队需要为下一次产品发布制定清晰的策略。',
      },
      {
        en: 'Modeling the dialogue is a useful strategy for speaking practice.',
        zh: '模仿对话是口语练习的有效策略。',
      },
    ],
    collocations: ['marketing strategy', 'learning strategy', 'develop a strategy'],
    imageUrl: '/images/words/work.jpg',
    sceneIds: [],
  },
  {
    id: 'submit',
    text: 'submit',
    phonetic: '/səbˈmɪt/',
    meanings: [{ partOfSpeech: 'v.', definition: '提交；递交；服从' }],
    examples: [
      {
        en: 'Please submit the report before noon on Thursday.',
        zh: '请在周四中午前提交报告。',
      },
      {
        en: 'You can submit your application online in a few minutes.',
        zh: '你可以在几分钟内在线提交申请。',
      },
    ],
    collocations: ['submit a report', 'submit an application', 'submit on time'],
    imageUrl: '/images/words/work.jpg',
    sceneIds: [],
  },
  {
    id: 'survey',
    text: 'survey',
    phonetic: '/ˈsɜːveɪ/',
    meanings: [{ partOfSpeech: 'n.', definition: '调查；问卷调查' }],
    examples: [
      {
        en: 'We did a short survey about study habits in our class.',
        zh: '我们在班里做了一项关于学习习惯的简短调查。',
      },
      {
        en: 'According to the survey, most people prefer learning with real-life scenes.',
        zh: '调查显示，大多数人更喜欢用真实场景学习。',
      },
      {
        en: 'The results of the survey are shown in the next slide.',
        zh: '调查结果在下一张幻灯片中展示。',
      },
    ],
    collocations: ['conduct a survey', 'survey results', 'online survey'],
    imageUrl: '/images/words/study.jpg',
    sceneIds: [],
  },
  {
    id: 'sustainable',
    text: 'sustainable',
    phonetic: '/səˈsteɪnəbl/',
    meanings: [{ partOfSpeech: 'adj.', definition: '可持续的；环保的' }],
    examples: [
      {
        en: 'Bringing your own cup is a simple way to make coffee habits more sustainable.',
        zh: '自带杯子是让喝咖啡更环保的一个简单方式。',
      },
      {
        en: 'The city is looking for sustainable ways to improve public transport.',
        zh: '这座城市在寻找改善公共交通的可持续方式。',
      },
    ],
    collocations: [
      'sustainable development',
      'sustainable lifestyle',
      'environmentally sustainable',
    ],
    imageUrl: '/images/words/daily-life.jpg',
    sceneIds: [],
  },
  {
    id: 'terminal',
    text: 'terminal',
    phonetic: '/ˈtɜːml/',
    meanings: [
      { partOfSpeech: 'n.', definition: '航站楼；终点站' },
      { partOfSpeech: 'adj.', definition: '末端的；晚期的' },
    ],
    examples: [
      {
        en: 'International flights leave from Terminal 2.',
        zh: '国际航班从 2 号航站楼出发。',
        sceneId: 'airport',
      },
      {
        en: 'Follow the signs to the departure terminal after you get off the shuttle.',
        zh: '下接驳车后，沿着指示牌前往出发航站楼。',
        sceneId: 'airport',
      },
      {
        en: 'There is a café and a small bookstore in the new terminal.',
        zh: '新航站楼里有一家咖啡馆和一家小书店。',
        sceneId: 'airport',
      },
    ],
    collocations: ['airport terminal', 'departure terminal', 'terminal building'],
    imageUrl: '/images/scenes/airport.jpg',
    sceneIds: ['airport'],
  },
  {
    id: 'tradition',
    text: 'tradition',
    phonetic: '/trəˈdɪʃn/',
    meanings: [{ partOfSpeech: 'n.', definition: '传统；惯例' }],
    examples: [
      {
        en: 'Sharing tea with guests is an old tradition in many families.',
        zh: '用茶招待客人是许多家庭的传统。',
      },
      {
        en: 'It is a family tradition to have a big dinner on New Year’s Eve.',
        zh: '除夕吃一顿丰盛的晚餐是我们的家庭传统。',
      },
    ],
    collocations: ['local tradition', 'family tradition', 'break with tradition'],
    imageUrl: '/images/words/daily-life.jpg',
    sceneIds: [],
  },
  {
    id: 'transit',
    text: 'transit',
    phonetic: '/ˈtrænzɪt/',
    meanings: [
      { partOfSpeech: 'n.', definition: '中转；运输' },
      { partOfSpeech: 'adj.', definition: '中转的' },
    ],
    examples: [
      {
        en: 'Transit passengers should stay in the international area.',
        zh: '中转乘客应停留在国际区域。',
        sceneId: 'airport',
      },
      {
        en: 'We had only fifty minutes in transit, so we hurried to the gate.',
        zh: '我们转机只有五十分钟，所以匆忙赶往登机口。',
        sceneId: 'airport',
      },
      {
        en: 'The airport has a free shuttle for passengers in transit.',
        zh: '机场为转机乘客提供免费摆渡车。',
        sceneId: 'airport',
      },
    ],
    collocations: ['in transit', 'transit passenger', 'transit visa'],
    imageUrl: '/images/scenes/airport.jpg',
    sceneIds: ['airport'],
  },
  {
    id: 'transport',
    text: 'transport',
    phonetic: '/ˈtrænspɔːt/',
    meanings: [{ partOfSpeech: 'n.', definition: '交通；运输；交通工具' }],
    examples: [
      {
        en: 'Public transport in this city is clean and easy to use.',
        zh: '这座城市的公共交通干净又好用。',
      },
      {
        en: 'We can take a bus or a train; which transport is faster?',
        zh: '我们可以坐公交或火车，哪种交通方式更快？',
      },
      {
        en: 'The hotel arranged transport from the airport to the city center.',
        zh: '酒店安排了从机场到市中心的接送。',
      },
    ],
    collocations: ['public transport', 'transport system', 'airport transport'],
    imageUrl: '/images/words/daily-life.jpg',
    sceneIds: [],
  },
  {
    id: 'urban',
    text: 'urban',
    phonetic: '/ˈɜːbən/',
    meanings: [{ partOfSpeech: 'adj.', definition: '城市的；都市的' }],
    examples: [
      {
        en: 'Urban cafés often double as workspaces for remote workers.',
        zh: '城市咖啡馆常常兼作远程办公者的工作空间。',
      },
      {
        en: 'More people are choosing urban life for better public services.',
        zh: '更多人为了更好的公共服务选择城市生活。',
      },
    ],
    collocations: ['urban area', 'urban life', 'urban planning'],
    imageUrl: '/images/words/daily-life.jpg',
    sceneIds: [],
  },
]
