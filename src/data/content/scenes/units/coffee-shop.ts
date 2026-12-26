import type { SceneUnit } from '@/types/content'

const COVER = '/images/scenes/coffee-shop.jpg'

/** Coffee Shop 场景的 6 个学习单元：第一阶段完整样板内容 */
export const coffeeShopUnits: SceneUnit[] = [
  {
    id: 'coffee-shop-placing-an-order',
    sceneId: 'coffee-shop',
    order: 1,
    title: 'Placing an Order',
    titleZh: '点单',
    intro: {
      title: '在吧台前点一杯咖啡',
      image: COVER,
      roles: [
        { name: 'Maya', identity: '第一次来这家咖啡店的顾客' },
        { name: 'Leo', identity: '吧台后的咖啡师' },
      ],
      background:
        'Maya 路过这家街角咖啡店，被窗边的暖光吸引进来。她站在吧台前，想点一杯咖啡和一份点心，店员 Leo 正微笑着等她开口。',
      objective: '学会用自然礼貌的句型完成点单，听懂“堂食还是外带”的询问，并知道去哪里取餐。',
    },
    words: [
      {
        wordId: 'order',
        sense: 'v. 点（餐）；n. 点单',
        example: {
          en: 'I’d like to order a medium latte, please.',
          zh: '我想点一杯中杯拿铁。',
          sceneId: 'coffee-shop',
        },
      },
      {
        wordId: 'menu',
        sense: 'n. 菜单',
        example: {
          en: 'Could I see the menu first?',
          zh: '我可以先看一下菜单吗？',
          sceneId: 'coffee-shop',
        },
      },
      {
        wordId: 'snack',
        sense: 'n. 零食；小吃',
        example: {
          en: 'Do you have any light snacks?',
          zh: '你们有清淡一点的小吃吗？',
          sceneId: 'coffee-shop',
        },
      },
    ],
    phrases: [
      {
        en: 'Could I get a …?',
        zh: '请给我来一份……好吗？',
        usage: '点单时最常用的礼貌表达，比 I want 更自然柔和。',
        exampleEn: 'Could I get a medium latte?',
        exampleZh: '请给我来一杯中杯拿铁好吗？',
      },
      {
        en: 'For here or to go?',
        zh: '堂食还是外带？',
        usage: '店员确认用餐方式时的固定问法；回答 for here 或 to go 即可。',
        exampleEn: 'For here or to go?',
        exampleZh: '在这儿喝还是带走？',
      },
      {
        en: 'Your order will be ready at the counter.',
        zh: '您的餐点会在吧台准备好。',
        usage: '店员告知取餐地点；ready at the counter 表示“在吧台取”。',
        exampleEn: 'Your order will be ready at the counter in a few minutes.',
        exampleZh: '您的餐点几分钟后会在吧台准备好。',
      },
    ],
    sentences: [
      {
        en: 'Could I get a medium latte and a blueberry muffin, please?',
        zh: '请给我一杯中杯拿铁和一个蓝莓玛芬，好吗？',
        context: '站在吧台前点单时，用 Could I get… 一次说清饮品和点心。',
      },
      {
        en: 'Could I take a quick look at the menu first?',
        zh: '我可以先快速看一下菜单吗？',
        context: '还没想好喝什么时，礼貌地请店员稍等。',
      },
      {
        en: 'I’ll have it for here, please.',
        zh: '我在这儿喝，谢谢。',
        context: '回答店员“堂食还是外带”的询问；如果要带走，把 for here 换成 to go。',
      },
    ],
    simulation: {
      title: '完成一次点单',
      rounds: [
        {
          id: 'u1-drink-choice',
          listenFirst: true,
          turns: [
            {
              speaker: 'Leo',
              text: 'Hi there! Welcome in. What can I get for you today?',
              zh: '你好，欢迎光临！今天想喝点什么？',
            },
            {
              speaker: 'Maya',
              text: 'Hi! Could I get a medium latte, please?',
              zh: '你好！请给我一杯中杯拿铁好吗？',
            },
          ],
          question: {
            kind: 'choice',
            prompt: '听对话，Maya 想点哪一种饮品？',
            options: ['A small latte', 'A medium latte', 'A large latte'],
            answer: 'A medium latte',
            explanation: 'Maya 说 “a medium latte”，所以她要的是中杯拿铁。',
          },
          relatedWordIds: ['order'],
        },
        {
          id: 'u1-snack-choice',
          turns: [
            {
              speaker: 'Leo',
              text: 'Would you like anything to eat with that? Our blueberry muffin is fresh out of the oven.',
              zh: '需要配点什么吃的吗？我们的蓝莓玛芬刚出炉。',
            },
            {
              speaker: 'Maya',
              text: 'That sounds good. Could I add a blueberry muffin, please?',
              zh: '听起来不错。可以再加一个蓝莓玛芬吗？',
            },
          ],
          question: {
            kind: 'choice',
            prompt: 'Maya 决定加点什么？',
            options: ['A blueberry muffin', 'An almond croissant', 'A slice of cheesecake'],
            answer: 'A blueberry muffin',
            explanation: 'Maya 说 “Could I add a blueberry muffin”，所以是蓝莓玛芬。',
          },
          relatedWordIds: ['snack', 'menu'],
        },
        {
          id: 'u1-pickup-fill',
          turns: [
            {
              speaker: 'Leo',
              text: 'Sure. For here or to go?',
              zh: '好的。在这儿喝还是带走？',
            },
            {
              speaker: 'Maya',
              text: 'For here, please.',
              zh: '在这儿喝，谢谢。',
            },
            {
              speaker: 'Leo',
              text: 'No problem. Your order will be ready at the counter.',
              zh: '没问题。您的餐点会在吧台准备好。',
            },
          ],
          question: {
            kind: 'fill',
            prompt: '完成店员的话：Your order will be ready at the ______.',
            answer: 'counter',
            acceptedAnswers: ['counter', 'the counter'],
            explanation: '取餐地点是吧台，所以填 counter。',
          },
          relatedWordIds: ['order'],
        },
      ],
    },
  },
  {
    id: 'coffee-shop-choosing-milk',
    sceneId: 'coffee-shop',
    order: 2,
    title: 'Choosing Milk',
    titleZh: '选择牛奶',
    intro: {
      title: '为拿铁选一种合适的奶',
      image: COVER,
      roles: [
        { name: 'Maya', identity: '想尝试燕麦奶的顾客' },
        { name: 'Leo', identity: '熟悉菜单的咖啡师' },
      ],
      background:
        'Maya 站在吧台前，看着菜单上的拿铁和卡布奇诺，却不确定该选哪种奶。Leo 主动介绍起店里的选择。',
      objective: '掌握描述饮品风味与原料的词汇，学会询问奶类选项并做出自己的选择。',
    },
    words: [
      {
        wordId: 'beverage',
        sense: 'n. 饮料（尤指咖啡、茶等非酒精饮品）',
        example: {
          en: 'What’s your most popular cold beverage?',
          zh: '你们最受欢迎的冷饮是什么？',
          sceneId: 'coffee-shop',
        },
      },
      {
        wordId: 'flavor',
        sense: 'n. 风味；味道',
        example: {
          en: 'Which milk gives the latte a nutty flavor?',
          zh: '哪种牛奶会给拿铁带来坚果风味？',
          sceneId: 'coffee-shop',
        },
      },
      {
        wordId: 'ingredient',
        sense: 'n. 原料；食材',
        example: {
          en: 'Oat milk is the main ingredient in this drink.',
          zh: '燕麦奶是这款饮品的主要原料。',
          sceneId: 'coffee-shop',
        },
      },
    ],
    phrases: [
      {
        en: 'What kind of milk would you like?',
        zh: '您想用哪种牛奶？',
        usage: '店员询问奶类选择时最常用的句子，也可以说 Which milk would you like?',
        exampleEn: 'What kind of milk would you like in your latte?',
        exampleZh: '您的拿铁想用哪种牛奶？',
      },
      {
        en: 'Do you have any dairy-free options?',
        zh: '有不含乳制品的选项吗？',
        usage: '乳糖不耐或想避开乳制品时，用 dairy-free 询问选择。',
        exampleEn: 'Do you have any dairy-free options for the latte?',
        exampleZh: '拿铁有不含乳制品的选择吗？',
      },
      {
        en: 'I’ll go with oat milk.',
        zh: '那我要燕麦奶吧。',
        usage: 'go with 表示在几个选项中做出决定，语气自然轻松。',
        exampleEn: 'I’ll go with oat milk, please.',
        exampleZh: '那我要燕麦奶吧。',
      },
    ],
    sentences: [
      {
        en: 'What kind of milk would you like in your latte?',
        zh: '您的拿铁想用哪种牛奶？',
        context: '店员确认饮品定制时，先询问牛奶种类。',
      },
      {
        en: 'Do you have any dairy-free options, like oat or almond milk?',
        zh: '有像燕麦奶或杏仁奶这样不含乳制品的选项吗？',
        context: '想避开乳制品时，用 like 举例让问题更清楚。',
      },
      {
        en: 'Oat milk adds a light, nutty flavor to the coffee.',
        zh: '燕麦奶会为咖啡增添一丝淡淡的坚果风味。',
        context: '店员介绍饮品风味时，常用 add a … flavor to… 结构。',
      },
    ],
    simulation: {
      title: '选一杯合适的奶',
      rounds: [
        {
          id: 'u2-milk-choice',
          listenFirst: true,
          turns: [
            {
              speaker: 'Leo',
              text: 'Hi! What can I get started for you?',
              zh: '你好！想点些什么？',
            },
            {
              speaker: 'Maya',
              text: 'I’d like a latte, but I’m not sure about the milk. Do you have any dairy-free options?',
              zh: '我想要一杯拿铁，但不确定选哪种奶。有不含乳制品的选择吗？',
            },
            {
              speaker: 'Leo',
              text: 'We do! Oat milk and almond milk are both popular.',
              zh: '有的！燕麦奶和杏仁奶都很受欢迎。',
            },
          ],
          question: {
            kind: 'choice',
            prompt: '听对话，Maya 想要什么类型的牛奶？',
            options: ['Whole milk', 'Dairy-free milk', 'No milk'],
            answer: 'Dairy-free milk',
            explanation:
              'Maya 问 “Do you have any dairy-free options?”，说明她想找不含乳制品的奶。',
          },
          relatedWordIds: ['beverage'],
        },
        {
          id: 'u2-flavor-fill',
          turns: [
            {
              speaker: 'Leo',
              text: 'Oat milk adds a light, nutty flavor to the latte. Almond milk is a little milder.',
              zh: '燕麦奶会给拿铁增添淡淡的坚果风味。杏仁奶的味道会更柔和一些。',
            },
            {
              speaker: 'Maya',
              text: 'The oat milk sounds interesting.',
              zh: '燕麦奶听起来很有意思。',
            },
          ],
          question: {
            kind: 'fill',
            prompt: '完成店员的话：Oat milk adds a light, nutty ______ to the latte.',
            answer: 'flavor',
            acceptedAnswers: ['flavor', 'flavour'],
            explanation: 'flavor（英式拼写 flavour）表示“风味”。',
          },
          relatedWordIds: ['flavor'],
        },
        {
          id: 'u2-final-choice',
          turns: [
            {
              speaker: 'Leo',
              text: 'So, which one would you like to try?',
              zh: '那你想试试哪一种？',
            },
            {
              speaker: 'Maya',
              text: 'I’ll go with oat milk, please.',
              zh: '那我要燕麦奶吧。',
            },
          ],
          question: {
            kind: 'choice',
            prompt: 'Maya 最后选择了哪种牛奶？',
            options: ['Oat milk', 'Almond milk', 'Whole milk'],
            answer: 'Oat milk',
            explanation: 'Maya 说 “I’ll go with oat milk”，所以她选了燕麦奶。',
          },
          relatedWordIds: ['ingredient'],
        },
      ],
    },
  },
  {
    id: 'coffee-shop-customizing-your-drink',
    sceneId: 'coffee-shop',
    order: 3,
    title: 'Customizing Your Drink',
    titleZh: '定制饮品',
    intro: {
      title: '少糖、少冰，刚刚好',
      image: COVER,
      roles: [
        { name: 'Maya', identity: '对甜度和冰量有要求的顾客' },
        { name: 'Leo', identity: '耐心确认偏好的咖啡师' },
      ],
      background:
        'Maya 想喝一杯不太甜、冰少一点的拿铁。Leo 一边确认她的偏好，一边介绍可以调整的选项。',
      objective: '学会表达甜度、冰量和杯型偏好，让点单更贴近自己的口味。',
    },
    words: [
      {
        wordId: 'ingredient',
        sense: 'n. 原料；食材',
        example: {
          en: 'The ingredients are simple: espresso, milk, and ice.',
          zh: '原料很简单：浓缩咖啡、牛奶和冰块。',
          sceneId: 'coffee-shop',
        },
      },
      {
        wordId: 'flavor',
        sense: 'n. 味道；风味',
        example: {
          en: 'Vanilla syrup gives the drink a warm, sweet flavor.',
          zh: '香草糖浆给饮品带来温暖甜润的风味。',
          sceneId: 'coffee-shop',
        },
      },
      {
        wordId: 'beverage',
        sense: 'n. 饮料',
        example: {
          en: 'You can customize any beverage on the menu.',
          zh: '菜单上的任何饮品都可以定制。',
          sceneId: 'coffee-shop',
        },
      },
    ],
    phrases: [
      {
        en: 'Could I have it less sweet?',
        zh: '可以少甜一点吗？',
        usage: 'less sweet 表示降低甜度；想完全不加糖可以说 no sugar。',
        exampleEn: 'Could I have the latte less sweet?',
        exampleZh: '这杯拿铁可以少甜一点吗？',
      },
      {
        en: 'Light ice, please.',
        zh: '少冰，谢谢。',
        usage: '点冷饮时说明冰量，常见说法还有 regular ice 和 no ice。',
        exampleEn: 'I’d like a cold latte with light ice, please.',
        exampleZh: '我想要一杯少冰的冰拿铁。',
      },
      {
        en: 'Would you like to make it a large?',
        zh: '需要换成大杯吗？',
        usage: '店员询问是否升级杯型时使用；可以回答 Yes, please. 或 No, medium is fine.',
        exampleEn: 'Would you like to make it a large for one dollar more?',
        exampleZh: '加一元可以换成大杯，需要吗？',
      },
    ],
    sentences: [
      {
        en: 'Could I have it less sweet with light ice?',
        zh: '可以少甜、少冰吗？',
        context: '点单时一次提出两个定制要求，简单直接。',
      },
      {
        en: 'Would you like to add an extra shot of espresso?',
        zh: '需要再加一份浓缩咖啡吗？',
        context: '店员询问是否加浓缩，shot 指一份浓缩咖啡。',
      },
      {
        en: 'No, medium is fine. Thank you.',
        zh: '不用了，中杯就好，谢谢。',
        context: '婉拒升级杯型，用 medium is fine 礼貌又自然。',
      },
    ],
    simulation: {
      title: '定制一杯少糖少冰的拿铁',
      rounds: [
        {
          id: 'u3-preference-choice',
          listenFirst: true,
          turns: [
            {
              speaker: 'Leo',
              text: 'How would you like your latte today?',
              zh: '今天的拿铁想怎么调整？',
            },
            {
              speaker: 'Maya',
              text: 'Could I have it less sweet and with light ice?',
              zh: '可以少甜、少冰吗？',
            },
          ],
          question: {
            kind: 'choice',
            prompt: '听对话，Maya 对饮品提出了哪些要求？',
            options: [
              'Extra sugar and no ice',
              'Less sweet and light ice',
              'More milk and extra ice',
            ],
            answer: 'Less sweet and light ice',
            explanation: 'Maya 说 “less sweet and with light ice”，即少甜、少冰。',
          },
          relatedWordIds: ['beverage'],
        },
        {
          id: 'u3-ingredients-fill',
          turns: [
            {
              speaker: 'Leo',
              text: 'Sure. We use simple ingredients: espresso, milk, and ice.',
              zh: '好的。我们用的原料很简单：浓缩咖啡、牛奶和冰块。',
            },
            {
              speaker: 'Maya',
              text: 'That sounds great.',
              zh: '听起来不错。',
            },
          ],
          question: {
            kind: 'fill',
            prompt: '完成店员的话：We use simple ______: espresso, milk, and ice.',
            answer: 'ingredients',
            acceptedAnswers: ['ingredients', 'ingredient'],
            explanation: '这里指制作饮品所用的多种原料，用复数 ingredients。',
          },
          relatedWordIds: ['ingredient'],
        },
        {
          id: 'u3-size-choice',
          turns: [
            {
              speaker: 'Leo',
              text: 'Would you like to make it a large?',
              zh: '需要换成大杯吗？',
            },
            {
              speaker: 'Maya',
              text: 'No, medium is fine. Thank you.',
              zh: '不用了，中杯就好，谢谢。',
            },
          ],
          question: {
            kind: 'choice',
            prompt: 'Maya 想换成大杯吗？',
            options: [
              'Yes, she wants a large.',
              'No, she wants a medium.',
              'No, she wants a small.',
            ],
            answer: 'No, she wants a medium.',
            explanation: 'Maya 说 “No, medium is fine.”，她选择中杯。',
          },
          relatedWordIds: ['flavor'],
        },
      ],
    },
  },
  {
    id: 'coffee-shop-making-recommendations',
    sceneId: 'coffee-shop',
    order: 4,
    title: 'Making Recommendations',
    titleZh: '推荐饮品',
    intro: {
      title: '请店员推荐一份下午茶',
      image: COVER,
      roles: [
        { name: 'Maya', identity: '想找清淡下午茶的顾客' },
        { name: 'Leo', identity: '了解招牌搭配的咖啡师' },
      ],
      background:
        '下午三点，Maya 想找一杯不太甜的饮品配点心。Leo 根据她的口味推荐了店里的招牌组合。',
      objective: '学会请别人推荐、描述自己的偏好，并得体地接受推荐。',
    },
    words: [
      {
        wordId: 'recommend',
        sense: 'v. 推荐；建议',
        example: {
          en: 'Which drink would you recommend for someone who doesn’t like sweet coffee?',
          zh: '对于不喜欢甜咖啡的人，你会推荐哪款饮品？',
          sceneId: 'coffee-shop',
        },
      },
      {
        wordId: 'pastry',
        sense: 'n. 糕点；酥皮点心',
        example: {
          en: 'The almond pastry goes well with a hot latte.',
          zh: '杏仁糕点和热拿铁很搭。',
          sceneId: 'coffee-shop',
        },
      },
      {
        wordId: 'snack',
        sense: 'n. 零食；小吃',
        example: {
          en: 'A light snack is perfect for a long afternoon.',
          zh: '漫长的下午来点清淡的小吃正合适。',
          sceneId: 'coffee-shop',
        },
      },
    ],
    phrases: [
      {
        en: 'What would you recommend?',
        zh: '你有什么推荐吗？',
        usage: '请店员推荐时最自然的问法，也可以加上 for someone who likes… 说明偏好。',
        exampleEn: 'What would you recommend for a light afternoon snack?',
        exampleZh: '下午想吃点清淡的，你有什么推荐？',
      },
      {
        en: 'I’m looking for something …',
        zh: '我想找……',
        usage: '描述需求时用 I’m looking for something + 形容词，比如 not too sweet。',
        exampleEn: 'I’m looking for something not too sweet.',
        exampleZh: '我想找不太甜的东西。',
      },
      {
        en: 'That sounds perfect.',
        zh: '听起来正合适。',
        usage: '接受推荐时的自然回应，比只说 OK 更有温度。',
        exampleEn: 'A honey cinnamon latte? That sounds perfect.',
        exampleZh: '蜂蜜肉桂拿铁？听起来正合适。',
      },
    ],
    sentences: [
      {
        en: 'What would you recommend for someone who doesn’t like sweet drinks?',
        zh: '对于不喜欢甜饮料的人，你会推荐什么？',
        context: '向店员说明偏好并请对方推荐。',
      },
      {
        en: 'I’m looking for something light to go with my coffee.',
        zh: '我想找点清淡的配咖啡。',
        context: '在柜台前挑点心时，用 light 表示不厚重、好消化。',
      },
      {
        en: 'That sounds perfect. I’ll take the honey cinnamon latte and an almond pastry.',
        zh: '听起来正合适。我要一杯蜂蜜肉桂拿铁和一个杏仁糕点。',
        context: '接受推荐并一次说清想点的饮品和点心。',
      },
    ],
    simulation: {
      title: '推荐一份下午茶',
      rounds: [
        {
          id: 'u4-snack-choice',
          listenFirst: true,
          turns: [
            {
              speaker: 'Leo',
              text: 'Hi again! Can I help you find something?',
              zh: '又见面啦！想找点什么？',
            },
            {
              speaker: 'Maya',
              text: 'I’m looking for something light to go with my coffee. What would you recommend?',
              zh: '我想找点清淡的配咖啡。你有什么推荐吗？',
            },
            {
              speaker: 'Leo',
              text: 'Our honey cinnamon latte with an almond pastry is a customer favorite.',
              zh: '我们的蜂蜜肉桂拿铁配杏仁糕点很受顾客欢迎。',
            },
          ],
          question: {
            kind: 'choice',
            prompt: '听对话，Maya 想要什么样的点心或饮品？',
            options: ['Something heavy and sweet', 'Something light', 'Something cold and sour'],
            answer: 'Something light',
            explanation: 'Maya 说 “I’m looking for something light”，她想要清淡一点的。',
          },
          relatedWordIds: ['recommend'],
        },
        {
          id: 'u4-pastry-fill',
          turns: [
            {
              speaker: 'Leo',
              text: 'The almond pastry is baked fresh this morning. It’s not too sweet.',
              zh: '杏仁糕点是今早新鲜烤的，不会太甜。',
            },
            {
              speaker: 'Maya',
              text: 'That sounds perfect.',
              zh: '听起来正合适。',
            },
          ],
          question: {
            kind: 'fill',
            prompt: '完成对话：The almond ______ is baked fresh this morning.',
            answer: 'pastry',
            explanation: 'almond pastry 指杏仁糕点。',
          },
          relatedWordIds: ['pastry'],
        },
        {
          id: 'u4-quantity-choice',
          turns: [
            {
              speaker: 'Leo',
              text: 'So, one honey cinnamon latte and one almond pastry?',
              zh: '所以是一杯蜂蜜肉桂拿铁和一个杏仁糕点？',
            },
            {
              speaker: 'Maya',
              text: 'Actually, could I get two lattes? My friend is joining me.',
              zh: '其实，可以给我两杯拿铁吗？我朋友一会儿过来。',
            },
          ],
          question: {
            kind: 'choice',
            prompt: 'Maya 最后点了几杯拿铁？',
            options: ['One latte', 'Two lattes', 'Three lattes'],
            answer: 'Two lattes',
            explanation: 'Maya 说 “could I get two lattes?”，因为朋友也来。',
          },
          relatedWordIds: ['snack'],
        },
      ],
    },
  },
  {
    id: 'coffee-shop-handling-problems',
    sceneId: 'coffee-shop',
    order: 5,
    title: 'Handling Problems',
    titleZh: '处理问题',
    intro: {
      title: '拿到的不是自己点的那杯',
      image: COVER,
      roles: [
        { name: 'Maya', identity: '拿到错误饮品的顾客' },
        { name: 'Leo', identity: '立刻帮忙处理的咖啡师' },
      ],
      background: '取餐时，Maya 发现拿到的是冰拿铁，而她要的是热拿铁。Leo 立刻道歉并帮她核对订单。',
      objective: '学会礼貌指出订单问题、听懂道歉与解决方案，并记住保留小票。',
    },
    words: [
      {
        wordId: 'delay',
        sense: 'n. / v. 延误；延迟',
        example: {
          en: 'Sorry for the delay. I’ll make your drink right away.',
          zh: '抱歉让您久等了。我马上为您重做饮品。',
          sceneId: 'coffee-shop',
        },
      },
      {
        wordId: 'order',
        sense: 'n. 订单；点单',
        example: {
          en: 'I think there’s been a mistake with my order.',
          zh: '我觉得我的订单好像弄错了。',
          sceneId: 'coffee-shop',
        },
      },
      {
        wordId: 'receipt',
        sense: 'n. 收据；小票',
        example: {
          en: 'Do you have your receipt with you?',
          zh: '您带小票了吗？',
          sceneId: 'coffee-shop',
        },
      },
    ],
    phrases: [
      {
        en: 'I think there’s been a mistake with my order.',
        zh: '我觉得我的订单好像弄错了。',
        usage: '发现餐点不对时，用 I think… 开头，语气缓和又清楚。',
        exampleEn: 'Excuse me, I think there’s been a mistake with my order.',
        exampleZh: '不好意思，我觉得我的订单好像弄错了。',
      },
      {
        en: 'Sorry for the wait.',
        zh: '抱歉让您久等了。',
        usage: '店员道歉或回应等待时的常用表达，比 Sorry for waiting 更自然。',
        exampleEn: 'Sorry for the wait. Let me check that for you.',
        exampleZh: '抱歉让您久等了。我帮您核对一下。',
      },
      {
        en: 'Could you check it for me?',
        zh: '可以帮我核对一下吗？',
        usage: '礼貌请求对方查看问题，check 后面可以直接跟 it 或 your order。',
        exampleEn: 'Could you check it for me?',
        exampleZh: '可以帮我核对一下吗？',
      },
    ],
    sentences: [
      {
        en: 'Excuse me, I ordered a hot latte, but this one is iced.',
        zh: '不好意思，我点的是热拿铁，但这杯是冰的。',
        context: '礼貌指出拿到的饮品与订单不符，用 but 说明差异。',
      },
      {
        en: 'Sorry for the wait. Let me check your order and fix that right away.',
        zh: '抱歉让您久等了。我核对一下您的订单，马上处理。',
        context: '店员道歉并给出解决方式，right away 表示“马上”。',
      },
      {
        en: 'Here’s your receipt. We’ll make a new hot latte for you without delay.',
        zh: '这是您的小票。我们会马上为您重做一杯热拿铁。',
        context: '店员递上小票并承诺尽快重做，without delay 表示“毫不拖延”。',
      },
    ],
    simulation: {
      title: '处理一杯做错的拿铁',
      rounds: [
        {
          id: 'u5-problem-choice',
          listenFirst: true,
          turns: [
            {
              speaker: 'Maya',
              text: 'Excuse me, I think there’s been a mistake with my order. I ordered a hot latte, but this one is iced.',
              zh: '不好意思，我觉得我的订单好像弄错了。我点的是热拿铁，但这杯是冰的。',
            },
            {
              speaker: 'Leo',
              text: 'Oh, I’m so sorry about that. Let me take a look.',
              zh: '啊，非常抱歉。让我看一下。',
            },
          ],
          question: {
            kind: 'choice',
            prompt: '听对话，Maya 的订单出了什么问题？',
            options: [
              'She got a hot latte instead of an iced latte.',
              'She got an iced latte instead of a hot latte.',
              'She didn’t get any drink.',
            ],
            answer: 'She got an iced latte instead of a hot latte.',
            explanation: 'Maya 点的是热拿铁，拿到的却是冰拿铁。',
          },
          relatedWordIds: ['order'],
        },
        {
          id: 'u5-drink-fill',
          turns: [
            {
              speaker: 'Leo',
              text: 'I see the problem. Your order says a hot latte. Sorry for the delay.',
              zh: '我看到问题了。您的订单写的是热拿铁。抱歉让您久等了。',
            },
            {
              speaker: 'Maya',
              text: 'No worries. Could you check it for me?',
              zh: '没关系。可以帮我核对一下吗？',
            },
            {
              speaker: 'Leo',
              text: 'Of course. I’ll make you a fresh hot latte right away.',
              zh: '当然。我马上为您重做一杯热拿铁。',
            },
          ],
          question: {
            kind: 'fill',
            prompt: '完成店员的话：I’ll make you a fresh hot ______ right away.',
            answer: 'latte',
            explanation: '店员要为 Maya 重做一杯热拿铁，所以填 latte。',
          },
          relatedWordIds: ['delay'],
        },
        {
          id: 'u5-receipt-choice',
          turns: [
            {
              speaker: 'Leo',
              text: 'Here’s your receipt. We’ll bring the new drink to your table in five minutes.',
              zh: '这是您的小票。我们五分钟后把新饮品送到您桌上。',
            },
            {
              speaker: 'Maya',
              text: 'Thank you so much.',
              zh: '太感谢了。',
            },
          ],
          question: {
            kind: 'choice',
            prompt: '店员打算怎么处理这杯做错的饮品？',
            options: [
              'Ask Maya to pay again',
              'Make a new hot latte right away',
              'Give Maya a cold drink instead',
            ],
            answer: 'Make a new hot latte right away',
            explanation: '店员说会马上重做一杯热拿铁，并把新饮品送到桌边。',
          },
          relatedWordIds: ['receipt'],
        },
      ],
    },
  },
  {
    id: 'coffee-shop-beyond-the-counter',
    sceneId: 'coffee-shop',
    order: 6,
    title: 'Beyond the Counter',
    titleZh: '吧台之外',
    intro: {
      title: '结账离开，也留下下次的期待',
      image: COVER,
      roles: [
        { name: 'Maya', identity: '准备结账离开的顾客' },
        { name: 'Leo', identity: '介绍季节饮品的咖啡师' },
      ],
      background: '喝完咖啡，Maya 准备结账离开。Leo 递上小票，还和她聊起了菜单上的季节限定。',
      objective: '学会结账、索要小票，并自然结束一段咖啡店对话，为下次再来留个期待。',
    },
    words: [
      {
        wordId: 'receipt',
        sense: 'n. 收据；小票',
        example: {
          en: 'Can I get a receipt, please?',
          zh: '可以给我一张小票吗？',
          sceneId: 'coffee-shop',
        },
      },
      {
        wordId: 'menu',
        sense: 'n. 菜单',
        example: {
          en: 'The seasonal drinks are on the menu near the counter.',
          zh: '季节限定饮品写在吧台旁的菜单上。',
          sceneId: 'coffee-shop',
        },
      },
      {
        wordId: 'recommend',
        sense: 'v. 推荐',
        example: {
          en: 'If you like fruity drinks, I’d recommend the berry tea.',
          zh: '如果你喜欢果味饮品，我会推荐莓果茶。',
          sceneId: 'coffee-shop',
        },
      },
    ],
    phrases: [
      {
        en: 'Could we have the bill, please?',
        zh: '可以结账吗？',
        usage: '在咖啡店或餐厅示意结账时的礼貌说法，也可以说 Could I get the bill?',
        exampleEn: 'Could we have the bill, please?',
        exampleZh: '我们可以结账吗？',
      },
      {
        en: 'Can I get a receipt?',
        zh: '可以给我一张小票吗？',
        usage: '结账后索要纸质或电子小票，常用 Can I get…?',
        exampleEn: 'Can I get a receipt, please?',
        exampleZh: '可以给我一张小票吗？',
      },
      {
        en: 'I’ll try that next time.',
        zh: '我下次试试那个。',
        usage: '结束对话、回应推荐时的自然说法，让交流有延续感。',
        exampleEn: 'Berry tea? I’ll try that next time.',
        exampleZh: '莓果茶？我下次试试。',
      },
    ],
    sentences: [
      {
        en: 'Could we have the bill, please? I’ll pay by card.',
        zh: '我们可以结账吗？我刷卡。',
        context: '用完餐准备离开时，示意结账并说明支付方式。',
      },
      {
        en: 'Can I get a receipt for my company expense report?',
        zh: '可以给我一张小票吗？我要用来报销。',
        context: '需要报销时，说明小票用途会让请求更清楚。',
      },
      {
        en: 'The seasonal drinks change every month, so I’d recommend the berry tea.',
        zh: '季节饮品每个月都会换，所以我推荐莓果茶。',
        context: '店员在菜单前介绍新品并给出推荐。',
      },
    ],
    simulation: {
      title: '结账与小票',
      rounds: [
        {
          id: 'u6-pay-choice',
          listenFirst: true,
          turns: [
            {
              speaker: 'Maya',
              text: 'Excuse me, could we have the bill, please?',
              zh: '不好意思，我们可以结账吗？',
            },
            {
              speaker: 'Leo',
              text: 'Of course. That’s twelve dollars altogether. How would you like to pay?',
              zh: '当然。一共十二美元。您想怎么付款？',
            },
            {
              speaker: 'Maya',
              text: 'By card, please.',
              zh: '刷卡，谢谢。',
            },
          ],
          question: {
            kind: 'choice',
            prompt: '听对话，Maya 打算怎么付款？',
            options: ['In cash', 'By card', 'By phone'],
            answer: 'By card',
            explanation: 'Maya 说 “By card, please.”，她选择刷卡付款。',
          },
          relatedWordIds: ['receipt'],
        },
        {
          id: 'u6-tea-fill',
          turns: [
            {
              speaker: 'Leo',
              text: 'No problem. Here’s your receipt. By the way, the seasonal drinks are on the menu over there.',
              zh: '没问题。这是您的小票。顺便说一下，季节饮品写在那边吧台的菜单上。',
            },
            {
              speaker: 'Maya',
              text: 'Oh, what would you recommend?',
              zh: '哦，你有什么推荐吗？',
            },
            {
              speaker: 'Leo',
              text: 'If you like fruity drinks, I’d recommend the berry tea.',
              zh: '如果你喜欢果味饮品，我会推荐莓果茶。',
            },
          ],
          question: {
            kind: 'fill',
            prompt: '完成店员的话：If you like fruity drinks, I’d recommend the berry ______.',
            answer: 'tea',
            explanation: '店员推荐的是菜单上的 berry tea（莓果茶）。',
          },
          relatedWordIds: ['recommend', 'menu'],
        },
        {
          id: 'u6-next-choice',
          turns: [
            {
              speaker: 'Maya',
              text: 'That sounds lovely. I’ll try that next time. Thanks for your help!',
              zh: '听起来很不错。我下次试试。谢谢你的帮忙！',
            },
            {
              speaker: 'Leo',
              text: 'You’re welcome. See you next time!',
              zh: '不客气，下次见！',
            },
          ],
          question: {
            kind: 'choice',
            prompt: 'Maya 对推荐有什么打算？',
            options: [
              'She wants to order it now.',
              'She will try it next time.',
              'She doesn’t like berry tea.',
            ],
            answer: 'She will try it next time.',
            explanation: 'Maya 说 “I’ll try that next time.”，她打算下次再来试试。',
          },
          relatedWordIds: ['recommend'],
        },
      ],
    },
  },
]
