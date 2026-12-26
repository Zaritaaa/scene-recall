import type { Word } from '@/types/content'

export const wordsAC: Word[] = [
  {
    id: 'accommodation',
    text: 'accommodation',
    phonetic: '/əˌkɒməˈdeɪʃn/',
    meanings: [{ partOfSpeech: 'n.', definition: '住处；住宿（安排）' }],
    examples: [
      {
        en: 'We booked comfortable accommodation near the station.',
        zh: '我们在车站附近订了舒适的住处。',
      },
      {
        en: 'The hotel provides accommodation for families traveling with children.',
        zh: '这家酒店为带孩子的家庭提供住宿。',
      },
      {
        en: 'Student accommodation is usually cheaper during the summer.',
        zh: '学生宿舍在夏天通常更便宜。',
      },
    ],
    collocations: ['book accommodation', 'student accommodation', 'accommodation costs'],
    imageUrl: '/images/words/daily-life.jpg',
    sceneIds: [],
  },
  {
    id: 'acquire',
    text: 'acquire',
    phonetic: '/əˈkwaɪə(r)/',
    meanings: [{ partOfSpeech: 'v.', definition: '获得；习得（知识、技能等）' }],
    examples: [
      {
        en: 'She acquired basic French before her trip to Paris.',
        zh: '去巴黎旅行前，她掌握了基础法语。',
      },
      {
        en: 'Students acquire new vocabulary faster when they use it in real situations.',
        zh: '学生在真实情境中使用新词时，掌握得更快。',
      },
    ],
    collocations: ['acquire knowledge', 'acquire a skill', 'acquire experience'],
    imageUrl: '/images/words/study.jpg',
    sceneIds: [],
  },
  {
    id: 'affordable',
    text: 'affordable',
    phonetic: '/əˈfɔːdəbl/',
    meanings: [{ partOfSpeech: 'adj.', definition: '负担得起的；价格合理的' }],
    examples: [
      {
        en: 'This café offers affordable breakfast sets for students.',
        zh: '这家咖啡店为学生提供价格实惠的早餐套餐。',
      },
      {
        en: 'We found an affordable hotel not far from the city center.',
        zh: '我们找到了一家离市中心不远、价格合理的酒店。',
      },
    ],
    collocations: ['affordable price', 'affordable housing', 'affordable option'],
    imageUrl: '/images/words/daily-life.jpg',
    sceneIds: [],
  },
  {
    id: 'analyze',
    text: 'analyze',
    phonetic: '/ˈænəlaɪz/',
    meanings: [{ partOfSpeech: 'v.', definition: '分析；解析' }],
    examples: [
      {
        en: 'The team analyzed the survey results before making a decision.',
        zh: '团队在做出决定前分析了调查结果。',
      },
      {
        en: 'You can analyze the main idea of the paragraph first.',
        zh: '你可以先分析这段话的主旨。',
      },
    ],
    collocations: ['analyze data', 'analyze a problem', 'carefully analyze'],
    imageUrl: '/images/words/study.jpg',
    sceneIds: [],
  },
  {
    id: 'appetizer',
    text: 'appetizer',
    phonetic: '/ˈæpɪtaɪzə(r)/',
    meanings: [{ partOfSpeech: 'n.', definition: '开胃菜；前菜' }],
    examples: [
      {
        en: 'We ordered a small appetizer to share before the main course.',
        zh: '我们在主菜前点了一份小开胃菜一起分享。',
        sceneId: 'restaurant',
      },
      {
        en: 'Would you like an appetizer while you wait for the rest of your group?',
        zh: '在等其他人到齐时，您要不要先来份开胃菜？',
        sceneId: 'restaurant',
      },
      {
        en: 'The soup is served as an appetizer, not a main dish.',
        zh: '这道汤是作为前菜，而不是主菜供应的。',
      },
    ],
    collocations: ['order an appetizer', 'light appetizer', 'share an appetizer'],
    imageUrl: '/images/scenes/restaurant.jpg',
    sceneIds: ['restaurant'],
  },
  {
    id: 'appointment',
    text: 'appointment',
    phonetic: '/əˈpɔɪntmənt/',
    meanings: [{ partOfSpeech: 'n.', definition: '预约；约定；任命' }],
    examples: [
      {
        en: 'I made a dental appointment for Friday afternoon.',
        zh: '我预约了周五下午看牙。',
      },
      {
        en: 'Please call ahead if you need to cancel your appointment.',
        zh: '如果需要取消预约，请提前打电话。',
      },
    ],
    collocations: ['make an appointment', 'keep an appointment', 'dental appointment'],
    imageUrl: '/images/words/daily-life.jpg',
    sceneIds: [],
  },
  {
    id: 'available',
    text: 'available',
    phonetic: '/əˈveɪləbl/',
    meanings: [{ partOfSpeech: 'adj.', definition: '有空的；可用的；（座位等）可供应的' }],
    examples: [
      {
        en: 'Excuse me, do you have a table available for two?',
        zh: '打扰一下，请问有两人桌的空位吗？',
        sceneId: 'restaurant',
      },
      {
        en: 'The window seats are available until six o’clock.',
        zh: '靠窗的座位在六点前都可以预订。',
        sceneId: 'restaurant',
      },
      {
        en: 'Is this afternoon available for a short meeting?',
        zh: '今天下午有空开个短会吗？',
      },
    ],
    collocations: ['be available for', 'available seats', 'readily available'],
    imageUrl: '/images/scenes/restaurant.jpg',
    sceneIds: ['restaurant'],
  },
  {
    id: 'baggage',
    text: 'baggage',
    phonetic: '/ˈbæɡɪdʒ/',
    meanings: [{ partOfSpeech: 'n.', definition: '行李（不可数名词）' }],
    examples: [
      {
        en: 'Please collect your baggage at Belt 5 after landing.',
        zh: '落地后请到 5 号行李转盘提取行李。',
        sceneId: 'airport',
      },
      {
        en: 'How much baggage are you allowed to carry on this flight?',
        zh: '这趟航班允许携带多少行李？',
        sceneId: 'airport',
      },
      {
        en: 'The airline sent my baggage to the hotel this morning.',
        zh: '航空公司今天上午把我的行李送到了酒店。',
      },
    ],
    collocations: ['checked baggage', 'baggage claim', 'excess baggage'],
    imageUrl: '/images/scenes/airport.jpg',
    sceneIds: ['airport'],
  },
  {
    id: 'benefit',
    text: 'benefit',
    phonetic: '/ˈbenɪfɪt/',
    meanings: [
      { partOfSpeech: 'n.', definition: '好处；益处' },
      { partOfSpeech: 'v.', definition: '使受益；得益于' },
    ],
    examples: [
      {
        en: 'Regular review brings long-term benefits to vocabulary learning.',
        zh: '定期复习对词汇学习有长期好处。',
      },
      {
        en: 'Both students and teachers benefit from clear feedback.',
        zh: '学生和老师都能从清晰的反馈中受益。',
      },
    ],
    collocations: ['benefit from', 'health benefits', 'mutual benefit'],
    imageUrl: '/images/words/study.jpg',
    sceneIds: [],
  },
  {
    id: 'beverage',
    text: 'beverage',
    phonetic: '/ˈbevərɪdʒ/',
    meanings: [{ partOfSpeech: 'n.', definition: '饮料（较正式的用语）' }],
    examples: [
      {
        en: 'Would you like a hot beverage with your pastry?',
        zh: '您要不要配一份热饮和糕点？',
        sceneId: 'coffee-shop',
      },
      {
        en: 'Cold beverages are listed at the back of the menu.',
        zh: '冷饮列在菜单后面。',
        sceneId: 'restaurant',
      },
      {
        en: 'The shop offers reusable cups for every beverage.',
        zh: '这家店为每种饮品提供可重复使用的杯子。',
      },
    ],
    collocations: ['hot beverage', 'cold beverage', 'beverage menu'],
    imageUrl: '/images/scenes/coffee-shop.jpg',
    sceneIds: ['coffee-shop', 'restaurant'],
  },
  {
    id: 'board',
    text: 'board',
    phonetic: '/bɔːd/',
    meanings: [{ partOfSpeech: 'v.', definition: '登机；上（船、车）' }],
    examples: [
      {
        en: 'Passengers for Flight CA123 will board at Gate 8.',
        zh: '乘坐 CA123 航班的乘客请在 8 号登机口登机。',
        sceneId: 'airport',
      },
      {
        en: 'Please have your passport ready before you board the plane.',
        zh: '登机前请准备好护照。',
        sceneId: 'airport',
      },
      {
        en: 'We should board now; the gate is closing.',
        zh: '我们现在该登机了，登机口要关闭了。',
        sceneId: 'airport',
      },
    ],
    collocations: ['board a plane', 'board a flight', 'on board'],
    imageUrl: '/images/scenes/airport.jpg',
    sceneIds: ['airport'],
  },
  {
    id: 'borrow',
    text: 'borrow',
    phonetic: '/ˈbɒrəʊ/',
    meanings: [{ partOfSpeech: 'v.', definition: '借入；借用' }],
    examples: [
      {
        en: 'Can I borrow your dictionary for a moment?',
        zh: '我可以借用一下你的词典吗？',
      },
      {
        en: 'I borrowed two books from the library to prepare for the exam.',
        zh: '我从图书馆借了两本书来备考。',
      },
    ],
    collocations: ['borrow from', 'borrow a book', 'borrow money'],
    imageUrl: '/images/words/study.jpg',
    sceneIds: [],
  },
  {
    id: 'budget',
    text: 'budget',
    phonetic: '/ˈbʌdʒɪt/',
    meanings: [
      { partOfSpeech: 'n.', definition: '预算' },
      { partOfSpeech: 'v.', definition: '编预算；安排开支' },
    ],
    examples: [
      {
        en: 'We need to finish the project without going over budget.',
        zh: '我们需要在不超预算的情况下完成项目。',
      },
      {
        en: 'The team budgeted carefully for next quarter’s marketing.',
        zh: '团队为下季度的市场推广做了细致的预算。',
      },
    ],
    collocations: ['on a tight budget', 'project budget', 'stay within budget'],
    imageUrl: '/images/words/work.jpg',
    sceneIds: [],
  },
  {
    id: 'collaborate',
    text: 'collaborate',
    phonetic: '/kəˈlæbəreɪt/',
    meanings: [{ partOfSpeech: 'v.', definition: '合作；协作' }],
    examples: [
      {
        en: 'Our design and marketing teams collaborate closely on new products.',
        zh: '我们的设计和市场团队在新产品上紧密合作。',
      },
      {
        en: 'She collaborated with colleagues in Singapore to prepare the proposal.',
        zh: '她与新加坡的同事合作准备提案。',
      },
    ],
    collocations: ['collaborate with', 'collaborate closely', 'collaborate on a project'],
    imageUrl: '/images/words/work.jpg',
    sceneIds: [],
  },
  {
    id: 'colleague',
    text: 'colleague',
    phonetic: '/ˈkɒliːɡ/',
    meanings: [{ partOfSpeech: 'n.', definition: '同事；同僚' }],
    examples: [
      {
        en: 'I asked my colleague to check the report before I sent it.',
        zh: '发报告前，我请同事帮我检查了一遍。',
      },
      {
        en: 'Good communication with colleagues makes daily work much easier.',
        zh: '与同事良好沟通能让日常工作轻松很多。',
      },
    ],
    collocations: ['a close colleague', 'former colleague', 'work with colleagues'],
    imageUrl: '/images/words/work.jpg',
    sceneIds: [],
  },
  {
    id: 'comprehensive',
    text: 'comprehensive',
    phonetic: '/ˌkɒmprɪˈhensɪv/',
    meanings: [{ partOfSpeech: 'adj.', definition: '全面的；综合的' }],
    examples: [
      {
        en: 'The course offers a comprehensive introduction to business English.',
        zh: '这门课程全面介绍了商务英语。',
      },
      {
        en: 'Please read the comprehensive guide before using the new system.',
        zh: '使用新系统前请阅读完整指南。',
      },
    ],
    collocations: ['comprehensive review', 'comprehensive guide', 'comprehensive understanding'],
    imageUrl: '/images/words/study.jpg',
    sceneIds: [],
  },
  {
    id: 'concentrate',
    text: 'concentrate',
    phonetic: '/ˈkɒnsntreɪt/',
    meanings: [{ partOfSpeech: 'v.', definition: '集中注意力；专心于' }],
    examples: [
      {
        en: 'Turn off notifications so you can concentrate on your reading.',
        zh: '关掉通知，这样你就能专心阅读。',
      },
      {
        en: 'I find it easier to concentrate in a quiet study room.',
        zh: '我发现安静的自习室里更容易集中注意力。',
      },
    ],
    collocations: ['concentrate on', 'concentrate hard', 'find it hard to concentrate'],
    imageUrl: '/images/words/study.jpg',
    sceneIds: [],
  },
  {
    id: 'confirm',
    text: 'confirm',
    phonetic: '/kənˈfɜːm/',
    meanings: [{ partOfSpeech: 'v.', definition: '确认；证实' }],
    examples: [
      {
        en: 'Could you confirm your reservation for tonight at seven?',
        zh: '您能确认一下今晚七点的预订吗？',
        sceneId: 'restaurant',
      },
      {
        en: 'Please confirm your flight online at least 24 hours before departure.',
        zh: '请在起飞前至少 24 小时在线确认航班。',
        sceneId: 'airport',
      },
      {
        en: 'I’m calling to confirm that the meeting is still at ten.',
        zh: '我打电话是想确认会议是否仍在十点。',
      },
    ],
    collocations: ['confirm a reservation', 'confirm a flight', 'confirm in writing'],
    imageUrl: '/images/scenes/airport.jpg',
    sceneIds: ['restaurant', 'airport'],
  },
  {
    id: 'consume',
    text: 'consume',
    phonetic: '/kənˈsjuːm/',
    meanings: [{ partOfSpeech: 'v.', definition: '消耗；消费；吃喝' }],
    examples: [
      {
        en: 'Modern homes consume less electricity than older ones.',
        zh: '现代住宅比老旧住宅耗电更少。',
      },
      {
        en: 'Try not to consume too much sugar in your daily drinks.',
        zh: '日常饮品中尽量不要摄入过多糖分。',
      },
    ],
    collocations: ['consume energy', 'consume time', 'consume less'],
    imageUrl: '/images/words/daily-life.jpg',
    sceneIds: [],
  },
  {
    id: 'critical',
    text: 'critical',
    phonetic: '/ˈkrɪtɪkl/',
    meanings: [{ partOfSpeech: 'adj.', definition: '关键的；批评的；危急的' }],
    examples: [
      {
        en: 'Good time management is critical for exam preparation.',
        zh: '良好的时间管理对备考至关重要。',
      },
      {
        en: 'The article takes a critical look at online learning habits.',
        zh: '这篇文章以批判的眼光审视在线学习习惯。',
      },
    ],
    collocations: ['critical thinking', 'be critical to', 'critical moment'],
    imageUrl: '/images/words/study.jpg',
    sceneIds: [],
  },
  {
    id: 'cuisine',
    text: 'cuisine',
    phonetic: '/kwɪˈziːn/',
    meanings: [{ partOfSpeech: 'n.', definition: '菜肴；烹饪风格' }],
    examples: [
      {
        en: 'This restaurant is famous for its simple local cuisine.',
        zh: '这家餐厅以朴实的地方菜闻名。',
        sceneId: 'restaurant',
      },
      {
        en: 'Would you like to try some traditional Thai cuisine while you’re here?',
        zh: '在这里期间，您想尝尝传统泰国菜吗？',
        sceneId: 'restaurant',
      },
      {
        en: 'The menu mixes French cuisine with fresh seasonal ingredients.',
        zh: '菜单把法式烹饪与新鲜时令食材结合在一起。',
      },
    ],
    collocations: ['local cuisine', 'traditional cuisine', 'fine cuisine'],
    imageUrl: '/images/scenes/restaurant.jpg',
    sceneIds: ['restaurant'],
  },
  {
    id: 'customs',
    text: 'customs',
    phonetic: '/ˈkʌstəmz/',
    meanings: [{ partOfSpeech: 'n.', definition: '海关；关税' }],
    examples: [
      {
        en: 'It took us twenty minutes to get through customs.',
        zh: '我们花了二十分钟通过海关。',
        sceneId: 'airport',
      },
      {
        en: 'Please declare any gifts at customs.',
        zh: '如有任何礼品，请在海关申报。',
        sceneId: 'airport',
      },
      {
        en: 'The customs officer checked my passport and asked about my luggage.',
        zh: '海关工作人员检查了我的护照，并询问了我的行李。',
        sceneId: 'airport',
      },
    ],
    collocations: ['go through customs', 'customs officer', 'customs declaration'],
    imageUrl: '/images/scenes/airport.jpg',
    sceneIds: ['airport'],
  },
]
