export const NAN_QI_META = Object.freeze({
  title: '难弃',
  author: '郭清枫',
  createdAt: '2013-12-13',
  createdAtDisplay: '二〇一三年十二月十三日',
  dateBasis: '依据原始 DOC 创建时间推定',
  publishedAt: '2026-07-25',
  dates: Object.freeze({
    created: Object.freeze({
      iso: '2013-12-13',
      display: '癸巳年十一月十一（2013 年 12 月 13 日）',
      basis: '依据原始 DOC 创建时间推定',
    }),
    published: Object.freeze({
      iso: '2026-07-25',
      display: '丙午年六月十二（2026 年 7 月 25 日）',
    }),
  }),
  description:
    '郭清枫原创诗作《难弃》：从人生错过写到情感执着，在寒水成冰之后仍未放弃。',
  summary:
    '从人生错过到寒水成冰，冷透彻骨，仍未放弃。',
  path: '/writing/nan-qi/',
});

export const NAN_QI_STANZAS = Object.freeze([
  Object.freeze([
    '几十载人生',
    '许多错过',
    '似是顺其自然',
    '有时又努力改变',
    '百年逝去',
    '人早已不在',
  ]),
  Object.freeze([
    '既然心有不甘',
    '又有什么而不敢为',
    '付之一笑不如放手一搏',
    '心早已麻木',
    '人已然颓废',
    '不知是否留有遗憾',
    '而又该不该去弥补',
  ]),
  Object.freeze([
    '红颜为水',
    '无色无形',
    '让人无法捉摸',
    '而又挥之不去',
    '不知道多少度',
    '才能使水温暖',
    '只是在冰凉的水中瑟瑟发抖',
    '不愿离去',
  ]),
  Object.freeze([
    '冬天已来',
    '奈何水已成冰',
    '纵然冷透了彻骨',
    '却从未放弃',
  ]),
]);

export const NAN_QI_INTERPRETATION =
  Object.freeze({
    lead:
      '这是一首从人生错过写到情感执着的诗。开篇在顺其自然与努力改变之间反复衡量，随后把无法捉摸、挥之不去的情感写成水；当冬天到来，水凝结成冰，留下的仍是不甘与难弃。',
    sections: Object.freeze([
      Object.freeze({
        index: '一',
        eyebrow: '错过与不甘',
        title: '顺其自然，不足以安慰一生',
        body:
          '“几十载人生”把一次犹豫放进漫长生命中审视。面对终将逝去的人生，所谓顺其自然不再足以安慰自己，“放手一搏”由此成为对遗憾的反抗。',
      }),
      Object.freeze({
        index: '二',
        eyebrow: '红颜为水',
        title: '无法握住，也无法摆脱',
        body:
          '水无色无形，难以握住，却能包围一个人。“不知道多少度，才能使水温暖”把不可测量的感情转化为温度问题：究竟需要多少真心与等待，才能让一颗冷下来的心重新有温度。',
      }),
      Object.freeze({
        index: '三',
        eyebrow: '寒水成冰',
        title: '冷透彻骨，仍未离去',
        body:
          '水仍能流动，冰却意味着凝固和封闭。诗中的人明知寒冷已经彻骨，仍然不愿离去；结尾的“从未放弃”因此同时包含坚持、不甘和无法抽身的悲凉。',
      }),
    ]),
    closing:
      '难弃的不是一段已经结冰的往事，而是其中仍未熄灭的不甘与希望。',
  });

export const NAN_QI_AI_READING = Object.freeze([
  Object.freeze({
    type: 'paragraph',
    text: '《难弃》从“几十载人生”起笔，并不真是在叙述几十年的经历，而是把一次难以放下的感情投射到整个人生的尺度上。它在追问：人生短暂，如果心中仍有不甘，究竟应该接受错过，还是冒险追回？',
  }),
  Object.freeze({ type: 'paragraph', text: '全诗的情绪可以分成四层。' }),
  Object.freeze({ type: 'heading', text: '一、顺其自然与主动改变' }),
  Object.freeze({ type: 'paragraph', text: '开篇首先写人生中的“错过”：' }),
  Object.freeze({ type: 'quote', lines: Object.freeze(['许多错过', '似是顺其自然', '有时又努力改变']) }),
  Object.freeze({
    type: 'paragraph',
    text: '这里存在第一组矛盾：一方面安慰自己一切是命运使然，另一方面又不甘心被命运安排。“百年逝去，人早已不在”突然把视野拉到生命终点——既然人生终究有限，许多顾虑似乎也就失去了意义。',
  }),
  Object.freeze({ type: 'paragraph', text: '因此诗中出现第一次情绪反转：' }),
  Object.freeze({ type: 'quote', lines: Object.freeze(['既然心有不甘', '又有什么而不敢为', '付之一笑不如放手一搏']) }),
  Object.freeze({
    type: 'paragraph',
    text: '它表达的不是单纯的豪迈，而是一个人在反复犹豫后，对自己发出的逼问：与其假装释然，不如真正争取一次。',
  }),
  Object.freeze({ type: 'heading', text: '二、所谓麻木，其实仍然在意' }),
  Object.freeze({ type: 'paragraph', text: '紧接着却又写：' }),
  Object.freeze({ type: 'quote', lines: Object.freeze(['心早已麻木', '人已然颓废', '不知是否留有遗憾', '而又该不该去弥补']) }),
  Object.freeze({
    type: 'paragraph',
    text: '“麻木”和“遗憾”其实互相矛盾。真正麻木的人，不会再追问该不该弥补。因此这里的麻木更像一种自我保护：表面上已经疲惫、颓废，内心却始终没有接受结局。',
  }),
  Object.freeze({
    type: 'paragraph',
    text: '这一段让诗从“放手一搏”的激昂，重新落回现实中的迟疑。想行动，却不知道是否还有意义；想放下，却又无法确认自己是否真的能够放下。',
  }),
  Object.freeze({ type: 'heading', text: '三、“红颜为水”是全诗最重要的意象' }),
  Object.freeze({ type: 'quote', lines: Object.freeze(['红颜为水', '无色无形', '让人无法捉摸', '而又挥之不去']) }),
  Object.freeze({
    type: 'paragraph',
    text: '这里的“红颜”可以理解为一个难以忘记的人，也可以理解为爱情本身。',
  }),
  Object.freeze({
    type: 'paragraph',
    text: '水没有固定形状，无法真正握住，却又能够渗入生活的每个角落。因此，“无法捉摸”写的是无法拥有，“挥之不去”写的是无法忘记。越想抓住，越容易从指间流走；越想摆脱，又越发现自己仍然身处其中。',
  }),
  Object.freeze({ type: 'quote', lines: Object.freeze(['不知道多少度', '才能使水温暖']) }),
  Object.freeze({
    type: 'paragraph',
    text: '“多少度”原本是可以测量的物理问题，在这里却变成了无法回答的感情问题：究竟需要付出多少真心、等待多少时间，才能让一颗冷淡的心产生温度？',
  }),
  Object.freeze({
    type: 'paragraph',
    text: '而“只是在冰凉的水中瑟瑟发抖，不愿离去”，说明诗中的人不仅想温暖对方，自己也已经被这段感情包围。明明感受到寒冷，仍舍不得离开。',
  }),
  Object.freeze({ type: 'heading', text: '四、水结成冰，感情从疏离变成封闭' }),
  Object.freeze({ type: 'quote', lines: Object.freeze(['冬天已来', '奈何水已成冰']) }),
  Object.freeze({
    type: 'paragraph',
    text: '水原本还能流动，意味着事情尚有变化的可能；水结成冰以后，则意味着关系已经凝固，曾经的可能性逐渐消失。',
  }),
  Object.freeze({ type: 'paragraph', text: '结尾却依然是：' }),
  Object.freeze({ type: 'quote', lines: Object.freeze(['纵然冷透了彻骨', '却从未放弃']) }),
  Object.freeze({
    type: 'paragraph',
    text: '这既可以理解为执着和勇气，也可以理解为一种令人心疼的自我困住：坚持本身已经不是因为看得见结果，而是因为一旦放弃，就像否定了过去全部的感情。',
  }),
  Object.freeze({ type: 'paragraph', text: '因此结尾并不是纯粹昂扬的。它同时包含坚定、悲凉和无望。' }),
  Object.freeze({ type: 'heading', text: '整体理解' }),
  Object.freeze({
    type: 'list',
    items: Object.freeze(['顺其自然与努力改变', '心已麻木与仍有不甘', '想要离开与不愿离去', '现实已经冰封与内心从未放弃']),
    text: '这首诗真正写的是几组不断冲突的力量：',
  }),
  Object.freeze({
    type: 'paragraph',
    text: '题目叫《难弃》，因为全诗不断在写“想要放下却无法放下”：从心有不甘、不愿离去，到水已成冰仍未放弃。诗中的人仿佛提前站在生命尽头回望现在：如果最终都会离开，那么此刻还有什么不敢争取？',
  }),
  Object.freeze({ type: 'paragraph', text: '全诗最核心的一句话可以概括为：' }),
  Object.freeze({ type: 'quote', lines: Object.freeze(['明知水已成冰，仍想用自己仅存的温度，将它重新融化。']) }),
  Object.freeze({
    type: 'paragraph',
    text: '它写的不只是爱情，也是在写一种性格——面对无法改变的事，仍然不愿承认自己无能为力。',
  }),
]);

export const NAN_QI_COPYRIGHT = Object.freeze({
  notice: '© 郭清枫。保留所有权利。',
  terms:
    '本作品为郭清枫原创。除法律法规另有规定外，未经作者事先书面授权，任何个人或机构不得转载、复制、摘编、改编、翻译、汇编、发行、通过信息网络传播、用于商业用途，亦不得用于人工智能模型训练、语料库或数据集。经授权使用时，须完整保留作者署名、作品名称、原文链接和本版权声明。',
  email: 'MrFung1231@icloud.com',
});
