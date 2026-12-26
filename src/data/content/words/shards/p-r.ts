import type { Word } from '@/types/content'

export const wordsPR: Word[] = [
  {
    id: 'passenger',
    text: 'passenger',
    phonetic: '/ˈpæsɪndʒə(r)/',
    meanings: [{ partOfSpeech: 'n.', definition: '乘客；旅客' }],
    examples: [
      {
        en: 'All passengers should fasten their seat belts before takeoff.',
        zh: '所有乘客应在起飞前系好安全带。',
        sceneId: 'airport',
      },
      {
        en: 'Passengers for Paris, please go to Gate 22.',
        zh: '前往巴黎的乘客请前往 22 号登机口。',
        sceneId: 'airport',
      },
      {
        en: 'The airline offered drinks to every passenger on the delayed flight.',
        zh: '航空公司给延误航班上的每位乘客提供了饮料。',
        sceneId: 'airport',
      },
    ],
    collocations: ['passenger seat', 'airline passengers', 'passenger information'],
    imageUrl: '/images/scenes/airport.jpg',
    sceneIds: ['airport'],
  },
  {
    id: 'passport',
    text: 'passport',
    phonetic: '/ˈpɑːspɔːt/',
    meanings: [{ partOfSpeech: 'n.', definition: '护照' }],
    examples: [
      {
        en: 'Please show your passport and ticket at the check-in desk.',
        zh: '请在值机柜台出示护照和机票。',
        sceneId: 'airport',
      },
      {
        en: 'My passport is in my hand luggage.',
        zh: '我的护照在手提行李里。',
        sceneId: 'airport',
      },
      {
        en: 'Make sure your passport is valid for at least six months.',
        zh: '请确保护照有效期至少有六个月。',
        sceneId: 'airport',
      },
    ],
    collocations: ['show your passport', 'passport number', 'renew a passport'],
    imageUrl: '/images/scenes/airport.jpg',
    sceneIds: ['airport'],
  },
  {
    id: 'pastry',
    text: 'pastry',
    phonetic: '/ˈpeɪstri/',
    meanings: [{ partOfSpeech: 'n.', definition: '糕点；酥皮点心' }],
    examples: [
      {
        en: 'Would you like a warm pastry with your coffee?',
        zh: '您想配咖啡来一份热糕点吗？',
        sceneId: 'coffee-shop',
      },
      {
        en: 'The pastries in the glass case are baked fresh every morning.',
        zh: '玻璃柜里的糕点每天早上现烤。',
        sceneId: 'coffee-shop',
      },
      {
        en: 'We ordered a light pastry for dessert.',
        zh: '我们点了一份清淡的糕点当甜品。',
        sceneId: 'restaurant',
      },
    ],
    collocations: ['fresh pastry', 'pastry case', 'sweet pastry'],
    imageUrl: '/images/scenes/coffee-shop.jpg',
    sceneIds: ['coffee-shop', 'restaurant'],
  },
  {
    id: 'perspective',
    text: 'perspective',
    phonetic: '/pəˈspektɪv/',
    meanings: [{ partOfSpeech: 'n.', definition: '观点；视角；透视' }],
    examples: [
      {
        en: 'Traveling gives you a new perspective on everyday life.',
        zh: '旅行能让你以新的视角看待日常生活。',
      },
      {
        en: 'Try to see the problem from your classmate’s perspective.',
        zh: '试着从同学的角度看这个问题。',
      },
    ],
    collocations: ['from a different perspective', 'new perspective', 'broaden your perspective'],
    imageUrl: '/images/words/study.jpg',
    sceneIds: [],
  },
  {
    id: 'potential',
    text: 'potential',
    phonetic: '/pəˈtenʃl/',
    meanings: [
      { partOfSpeech: 'adj.', definition: '潜在的；可能的' },
      { partOfSpeech: 'n.', definition: '潜力；可能性' },
    ],
    examples: [
      {
        en: 'We should discuss the potential risks before launching the plan.',
        zh: '在启动计划前，我们应该讨论潜在风险。',
      },
      {
        en: 'She has great potential as a team leader.',
        zh: '她作为团队负责人很有潜力。',
      },
    ],
    collocations: ['potential customers', 'great potential', 'reach your potential'],
    imageUrl: '/images/words/work.jpg',
    sceneIds: [],
  },
  {
    id: 'priority',
    text: 'priority',
    phonetic: '/praɪˈɒrəti/',
    meanings: [{ partOfSpeech: 'n.', definition: '优先事项；优先权' }],
    examples: [
      {
        en: 'My top priority this week is finishing the client report.',
        zh: '我这周的首要任务是完成客户报告。',
      },
      {
        en: 'When everything feels urgent, set priorities and start with the most important task.',
        zh: '当所有事都很急时，先分清轻重缓急，从最重要的任务开始。',
      },
    ],
    collocations: ['top priority', 'set priorities', 'give priority to'],
    imageUrl: '/images/words/work.jpg',
    sceneIds: [],
  },
  {
    id: 'productive',
    text: 'productive',
    phonetic: '/prəˈdʌktɪv/',
    meanings: [{ partOfSpeech: 'adj.', definition: '高效的；富有成效的' }],
    examples: [
      {
        en: 'A short walk after lunch helps me feel more productive in the afternoon.',
        zh: '午饭后散散步让我下午效率更高。',
      },
      {
        en: 'We had a productive meeting and agreed on the next steps.',
        zh: '我们开了一次富有成效的会议，并确定了下一步。',
      },
    ],
    collocations: ['productive day', 'productive meeting', 'highly productive'],
    imageUrl: '/images/words/work.jpg',
    sceneIds: [],
  },
  {
    id: 'project',
    text: 'project',
    phonetic: '/ˈprɒdʒekt/',
    meanings: [{ partOfSpeech: 'n.', definition: '项目；计划；课题' }],
    examples: [
      {
        en: 'Our team is working on a new project for a local café.',
        zh: '我们团队正在为一个本地咖啡馆做新项目。',
      },
      {
        en: 'I will send you the project plan by Friday.',
        zh: '我会在周五前把项目计划发给你。',
      },
    ],
    collocations: ['work on a project', 'project plan', 'team project'],
    imageUrl: '/images/words/work.jpg',
    sceneIds: [],
  },
  {
    id: 'proposal',
    text: 'proposal',
    phonetic: '/prəˈpəʊzl/',
    meanings: [{ partOfSpeech: 'n.', definition: '提案；建议书' }],
    examples: [
      {
        en: 'The client asked us to revise the proposal before Friday.',
        zh: '客户要求我们在周五前修改提案。',
      },
      {
        en: 'Her proposal to shorten meetings was welcomed by the team.',
        zh: '她缩短会议的建议受到了团队欢迎。',
      },
    ],
    collocations: ['submit a proposal', 'business proposal', 'accept a proposal'],
    imageUrl: '/images/words/work.jpg',
    sceneIds: [],
  },
  {
    id: 'receipt',
    text: 'receipt',
    phonetic: '/rɪˈsiːt/',
    meanings: [{ partOfSpeech: 'n.', definition: '收据；小票' }],
    examples: [
      {
        en: 'Here is your receipt; please keep it for your records.',
        zh: '这是您的小票，请留存备查。',
        sceneId: 'restaurant',
      },
      {
        en: 'Would you like a receipt with your order?',
        zh: '您的点单需要小票吗？',
        sceneId: 'coffee-shop',
      },
      {
        en: 'I need the receipt to claim the meal on my travel expenses.',
        zh: '我需要收据来报销这顿饭。',
        sceneId: 'restaurant',
      },
    ],
    collocations: ['keep the receipt', 'ask for a receipt', 'digital receipt'],
    imageUrl: '/images/scenes/restaurant.jpg',
    sceneIds: ['restaurant', 'coffee-shop'],
  },
  {
    id: 'recommend',
    text: 'recommend',
    phonetic: '/ˌrekəˈmend/',
    meanings: [{ partOfSpeech: 'v.', definition: '推荐；建议；劝告' }],
    examples: [
      {
        en: 'Could you recommend a drink that isn’t too sweet?',
        zh: '您能推荐一款不太甜的饮品吗？',
        sceneId: 'coffee-shop',
      },
      {
        en: 'What do you recommend for the main course?',
        zh: '主菜您推荐什么？',
        sceneId: 'restaurant',
      },
      {
        en: 'I recommend booking a table before seven on weekends.',
        zh: '我建议周末七点前订桌。',
        sceneId: 'restaurant',
      },
    ],
    collocations: ['highly recommend', 'recommend a dish', 'recommend doing'],
    imageUrl: '/images/scenes/coffee-shop.jpg',
    sceneIds: ['coffee-shop', 'restaurant'],
  },
  {
    id: 'report',
    text: 'report',
    phonetic: '/rɪˈpɔːt/',
    meanings: [
      { partOfSpeech: 'n.', definition: '报告；报道' },
      { partOfSpeech: 'v.', definition: '报告；汇报' },
    ],
    examples: [
      {
        en: 'I need to finish the weekly report before I leave.',
        zh: '我得在下班前完成周报。',
      },
      {
        en: 'Please report any problems to your team leader right away.',
        zh: '如有任何问题，请立即向组长报告。',
      },
    ],
    collocations: ['write a report', 'weekly report', 'report a problem'],
    imageUrl: '/images/words/work.jpg',
    sceneIds: [],
  },
  {
    id: 'research',
    text: 'research',
    phonetic: '/rɪˈsɜːtʃ/',
    meanings: [
      { partOfSpeech: 'n.', definition: '研究；调查' },
      { partOfSpeech: 'v.', definition: '研究；调查' },
    ],
    examples: [
      {
        en: 'Recent research shows that sleep improves memory.',
        zh: '近期研究表明睡眠能提高记忆力。',
      },
      {
        en: 'I researched local customs before traveling abroad.',
        zh: '出国旅行前我查阅了当地风俗。',
      },
      {
        en: 'She is doing research on how people learn new words.',
        zh: '她在研究人们如何学习新词。',
      },
    ],
    collocations: ['do research', 'research shows', 'market research'],
    imageUrl: '/images/words/study.jpg',
    sceneIds: [],
  },
  {
    id: 'reservation',
    text: 'reservation',
    phonetic: '/ˌrezəˈveɪʃn/',
    meanings: [{ partOfSpeech: 'n.', definition: '预订；预约' }],
    examples: [
      {
        en: 'I have a reservation for two at seven o’clock.',
        zh: '我预订了七点的两人桌。',
        sceneId: 'restaurant',
      },
      {
        en: 'Could I change my reservation to Friday evening?',
        zh: '我可以把预订改到周五晚上吗？',
        sceneId: 'restaurant',
      },
      {
        en: 'We recommend making a reservation for weekend dinners.',
        zh: '我们建议周末晚餐提前预订。',
        sceneId: 'restaurant',
      },
    ],
    collocations: ['make a reservation', 'dinner reservation', 'cancel a reservation'],
    imageUrl: '/images/scenes/restaurant.jpg',
    sceneIds: ['restaurant'],
  },
  {
    id: 'reserve',
    text: 'reserve',
    phonetic: '/rɪˈzɜːv/',
    meanings: [{ partOfSpeech: 'v.', definition: '预订；保留' }],
    examples: [
      {
        en: 'I’d like to reserve a table by the window for tonight.',
        zh: '我想预订今晚靠窗的桌子。',
        sceneId: 'restaurant',
      },
      {
        en: 'Could you reserve the last two seats for us?',
        zh: '您能为我们保留最后两个座位吗？',
        sceneId: 'restaurant',
      },
      {
        en: 'We should reserve some time each day for review.',
        zh: '我们每天应该留出一些时间复习。',
      },
    ],
    collocations: ['reserve a table', 'reserve seats', 'reserve the right'],
    imageUrl: '/images/scenes/restaurant.jpg',
    sceneIds: ['restaurant'],
  },
  {
    id: 'review',
    text: 'review',
    phonetic: '/rɪˈvjuː/',
    meanings: [
      { partOfSpeech: 'v.', definition: '复习；回顾；评论' },
      { partOfSpeech: 'n.', definition: '复习；回顾；评论' },
    ],
    examples: [
      {
        en: 'I review new words for ten minutes before bed.',
        zh: '我睡前复习十分钟新词。',
      },
      {
        en: 'After the meeting, we reviewed the main points together.',
        zh: '会议结束后，我们一起回顾了要点。',
      },
      {
        en: 'The coffee shop has many positive reviews online.',
        zh: '这家咖啡店在网上有很多好评。',
      },
    ],
    collocations: ['review notes', 'review new words', 'positive review'],
    imageUrl: '/images/words/study.jpg',
    sceneIds: [],
  },
  {
    id: 'revise',
    text: 'revise',
    phonetic: '/rɪˈvaɪz/',
    meanings: [{ partOfSpeech: 'v.', definition: '修改；修订' }],
    examples: [
      {
        en: 'We need to revise the plan based on the client’s feedback.',
        zh: '我们需要根据客户反馈修改计划。',
      },
      {
        en: 'I revised the report twice to make it clearer.',
        zh: '我把报告改了两遍，让它更清楚。',
      },
    ],
    collocations: ['revise a plan', 'revise a draft', 'revise your work'],
    imageUrl: '/images/words/work.jpg',
    sceneIds: [],
  },
]
