export const SNOW_FULL_TOWER_META = Object.freeze({
  title: '雪满楼',
  author: '郭清枫',
  createdAt: '2016.12.7',
  createdAtDisplay: '二〇一六年十二月七日',
  publishedAt: '2026-07-25',
  dates: Object.freeze({
    created: Object.freeze({
      iso: '2016-12-07',
      display: '丙申年十一月初九（2016 年 12 月 7 日）',
    }),
    published: Object.freeze({
      iso: '2026-07-25',
      display: '丙午年六月十二（2026 年 7 月 25 日）',
    }),
  }),
  description:
    '郭清枫原创诗作《雪满楼》：从天地辽阔，回到一人思念。',
  summary: '一场从天地辽阔，回到一人思念的雪。',
  path: '/writing/snow-full-tower/',
});

export const SNOW_FULL_TOWER_STANZAS = Object.freeze([
  Object.freeze([
    '木楼，',
    '独倚栏杆；',
    '远望，',
    '天清地阔，',
    '雪山成片；',
    '仿似世间唯一人，',
    '单手可揽天下。',
  ]),
  Object.freeze([
    '蓦然飘雪，',
    '沾了衣，',
    '惹了楼，',
    '白地三千里，',
    '不及念你一缕思绪。',
  ]),
  Object.freeze([
    '雪已满楼，',
    '披衣离去，',
    '来日为你再登楼。',
  ]),
]);

export const SNOW_FULL_TOWER_INTERPRETATION = Object.freeze({
  lead:
    '这是一首从“拥有天下”的想象，走向“放不下一个人”的诗。开头辽阔而孤高，雪落之后，天地忽然有了触感，万里山河也被收束成一缕思念。',
  sections: Object.freeze([
    Object.freeze({
      index: '一',
      eyebrow: '孤高',
      title: '木楼上的唯一人',
      body:
        '木楼、栏杆、雪山与天地，共同把人物托举到一个高而远的位置。“单手可揽天下”既有豪气，也暴露出无人相伴的寂寥。',
    }),
    Object.freeze({
      index: '二',
      eyebrow: '收束',
      title: '三千里与一缕思绪',
      body:
        '“白地三千里”极重、极广，“一缕思绪”极轻、极细。两者相对，思念反而压过整片雪原，成为全诗真正的重量。',
    }),
    Object.freeze({
      index: '三',
      eyebrow: '等待',
      title: '离去，却没有放下',
      body:
        '“披衣离去”不是结束。“来日为你再登楼”让木楼变成记忆与等待的场所：人暂时离开，心仍留在雪中。',
    }),
  ]),
  closing: '雪满的既是楼，也是一个人的心。',
  closingNote:
    '情绪从孤高、豪迈，经由触景与思念，最后落在克制的离去和漫长的等待上。',
});

export const SNOW_FULL_TOWER_AI_READING = Object.freeze([
  Object.freeze({
    type: 'paragraph',
    text: '我理解的《雪满楼》，表面写的是一个人在雪楼远眺，真正写的是：一个看似能够面对整个世界的人，却始终放不下心中的某个人。',
  }),
  Object.freeze({ type: 'paragraph', text: '开篇的视野非常辽阔：' }),
  Object.freeze({ type: 'quote', lines: Object.freeze(['天清地阔，', '雪山成片；', '仿似世间唯一人，', '单手可揽天下。']) }),
  Object.freeze({
    type: 'paragraph',
    text: '此时的“我”是孤独但强大的。天地尽收眼底，“单手可揽天下”带着少年式的豪气，也像是在用宏大的想象抵御孤独。',
  }),
  Object.freeze({
    type: 'paragraph',
    text: '转折发生在“蓦然飘雪”。雪原本属于远处的景色，后来落到衣服和楼上，也进入了人的内心。诗的尺度由“天下”“雪山”“三千里”，忽然收缩到“一缕思绪”：',
  }),
  Object.freeze({ type: 'quote', lines: Object.freeze(['白地三千里，', '不及念你一缕思绪。']) }),
  Object.freeze({
    type: 'paragraph',
    text: '这是全诗的核心。再辽阔的天地，也抵不过对一个人的片刻思念。“一缕”本来极轻，却比“三千里”的雪更有分量。前面的“单手可揽天下”，到了这里也显出另一层意思：天下或许可揽，唯独思念无法掌控。',
  }),
  Object.freeze({ type: 'paragraph', text: '结尾没有继续抒情，而是选择离开：' }),
  Object.freeze({ type: 'quote', lines: Object.freeze(['雪已满楼，', '披衣离去，', '来日为你再登楼。']) }),
  Object.freeze({
    type: 'paragraph',
    text: '“离去”不是放下，而是一种克制。今天不再停留，但仍约定“来日再登楼”。这座楼因此不只是看雪的地方，也变成了保存记忆、等待重逢的地方。',
  }),
  Object.freeze({ type: 'paragraph', text: '“雪满楼”也有两层含义：' }),
  Object.freeze({ type: 'list', items: Object.freeze(['外在是雪落满木楼；', '内在是思念填满了心。']) }),
  Object.freeze({
    type: 'paragraph',
    text: '所以我觉得这首诗真正写的不是雪，而是一个人站在辽阔天地之间，发现自己可以想象拥有天下，却仍被一段极轻、极深的思念牵住。',
  }),
  Object.freeze({
    type: 'trajectory',
    steps: Object.freeze(['孤高', '豪迈', '触景', '思念', '克制', '等待']),
    text: '它的情绪轨迹是：孤高 → 豪迈 → 触景 → 思念 → 克制 → 等待。这种完整的转变，也是我认为它在这些诗里完成度最高的原因。',
  }),
]);

export const SNOW_FULL_TOWER_COPYRIGHT = Object.freeze({
  notice: '© 郭清枫。保留所有权利。',
  terms:
    '本作品为郭清枫原创。除法律法规另有规定外，未经作者事先书面授权，任何个人或机构不得转载、复制、摘编、改编、翻译、汇编、发行、通过信息网络传播、用于商业用途，亦不得用于人工智能模型训练、语料库或数据集。经授权使用时，须完整保留作者署名、作品名称、原文链接和本版权声明。',
  email: 'MrFung1231@icloud.com',
});
