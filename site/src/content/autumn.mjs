export const AUTUMN_META = Object.freeze({
  title: '秋',
  author: '郭清枫',
  dates: Object.freeze({
    created: Object.freeze({
      iso: '2015-12-17',
      display: '乙未年十一月初七（2015 年 12 月 17 日）',
    }),
    published: Object.freeze({
      iso: '2026-07-26',
      display: '丙午年六月十三（2026 年 7 月 26 日）',
    }),
  }),
  description: '郭清枫原创诗作《秋》：从风起、回首到日暮归途。',
  summary: '回首的一刻，时间已经走远。',
  path: '/writing/autumn/',
});

export const AUTUMN_STANZAS = Object.freeze([
  Object.freeze([
    '风轻轻吹过',
    '寒意微凉',
    '缓缓的走着',
    '碎了落叶',
    '散不去的凄清',
    '乱了人心',
  ]),
  Object.freeze([
    '仰望天空',
    '仍是苍白',
    '停下缓慢的脚步',
    '想回首',
    '看那几片的飘零',
    '终究是晚了',
  ]),
  Object.freeze([
    '追不上时光的脚步',
    '尤其在这个悲伤的季节',
    '伫立了许久',
    '不觉日暮',
    '几声雁叫中',
    '踏上归途',
  ]),
]);

export const AUTUMN_INTERPRETATION = Object.freeze({
  lead:
    '这首诗从秋日独行写起，在风、落叶、苍白天空与日暮之间，完成了一次由触景、停步、回首到归途的情绪转变。它写的不只是悲秋，更是在写人意识到时光无法追回以后，如何重新迈步。',
  sections: Object.freeze([
    Object.freeze({
      index: '一',
      eyebrow: '风起',
      title: '行走从轻微寒意开始',
      body:
        '“风轻轻吹过”和“寒意微凉”都很轻，真正打乱人心的是脚下被踏碎的落叶。景物由触觉进入听觉，再进入内心，“碎了落叶”也像打破了原本维持的平静。',
    }),
    Object.freeze({
      index: '二',
      eyebrow: '回首',
      title: '停下脚步，却已经晚了',
      body:
        '人物从行走转为仰望，又从仰望转为回首。“终究是晚了”没有说明究竟错过了什么，因此可以容纳旧事、旧人和已经无法回到的时间，成为全诗最重要的转折。',
    }),
    Object.freeze({
      index: '三',
      eyebrow: '归途',
      title: '没有追回什么，仍然继续行走',
      body:
        '从白日到日暮，从独自伫立到雁声响起，时间没有因为人的停步而停止。“踏上归途”不是彻底释然，而是在明白无法追回以后，仍选择重新向前。',
    }),
  ]),
  closing: '秋真正写的不是落叶，而是回头时才发现，许多事情已经晚了。',
});

export const AUTUMN_AI_READING = Object.freeze([
  Object.freeze({
    type: 'paragraph',
    text: '《秋》表面写的是一个人在秋日缓慢行走，真正写的是：人在想要回首的一刻，才发现时间已经先一步走远。',
  }),
  Object.freeze({
    type: 'paragraph',
    text: '全诗没有激烈的情绪，而是让情绪跟随脚步慢慢发生。风起、落叶碎、天空苍白、日暮、雁鸣、归途，这些景象按照时间顺序出现，使诗像一次真实发生的秋日独行。',
  }),
  Object.freeze({ type: 'heading', text: '一、风与落叶：景物先进入身体' }),
  Object.freeze({ type: 'quote', lines: Object.freeze(['风轻轻吹过', '寒意微凉', '缓缓的走着']) }),
  Object.freeze({
    type: 'paragraph',
    text: '开篇的风和寒意都很轻，没有立刻把悲伤说出来。人物只是在走，情绪尚未被命名。',
  }),
  Object.freeze({ type: 'paragraph', text: '转折首先发生在脚下：' }),
  Object.freeze({ type: 'quote', lines: Object.freeze(['碎了落叶', '散不去的凄清', '乱了人心']) }),
  Object.freeze({
    type: 'paragraph',
    text: '“碎了落叶”既是动作，也是声音。落叶原本已经离开枝头，又在脚下被踏碎，具有一种无法复原的意味。真正被打乱的并不只是落叶，而是一直勉强维持平静的人心。',
  }),
  Object.freeze({ type: 'heading', text: '二、停步与回首：全诗最重要的转折' }),
  Object.freeze({ type: 'quote', lines: Object.freeze(['仰望天空', '仍是苍白', '停下缓慢的脚步', '想回首']) }),
  Object.freeze({
    type: 'paragraph',
    text: '人物先仰望，再停步，最后想回首。视线从天空回到身后，诗也从写景进入对往事的凝视。',
  }),
  Object.freeze({ type: 'quote', lines: Object.freeze(['看那几片的飘零', '终究是晚了']) }),
  Object.freeze({
    type: 'paragraph',
    text: '“终究是晚了”没有明确说明究竟晚在何处。正因为没有说破，它可以是没有看清落叶飘落的瞬间，也可以是没有留住一个人、没有挽回一件事，或者直到此刻才意识到某段时间已经过去。',
  }),
  Object.freeze({
    type: 'paragraph',
    text: '这句话很轻，却是全诗最重的一句。它把眼前的秋景变成了对时间的体会：有些事情并不是不想追回，而是在想要回头时，已经失去了追回的可能。',
  }),
  Object.freeze({ type: 'heading', text: '三、日暮与雁鸣：时间没有停下' }),
  Object.freeze({ type: 'quote', lines: Object.freeze(['追不上时光的脚步', '尤其在这个悲伤的季节']) }),
  Object.freeze({
    type: 'paragraph',
    text: '前面是人在缓慢行走，这里则写“时光的脚步”。人的脚步可以停下，时间的脚步却不会停。两种脚步形成对照，也解释了为什么“终究是晚了”。',
  }),
  Object.freeze({ type: 'quote', lines: Object.freeze(['伫立了许久', '不觉日暮']) }),
  Object.freeze({
    type: 'paragraph',
    text: '“伫立”像是在和过去相持，但白日仍然走向黄昏。人物没有追回什么，反而在停留中再次看见时间流逝。',
  }),
  Object.freeze({ type: 'paragraph', text: '结尾出现雁声：' }),
  Object.freeze({ type: 'quote', lines: Object.freeze(['几声雁叫中', '踏上归途']) }),
  Object.freeze({
    type: 'paragraph',
    text: '雁鸣把静止的画面重新唤醒。“踏上归途”不是彻底放下，也不是突然振作，而是一种克制的接受：既然无法追回，仍然要继续走完眼前的路。',
  }),
  Object.freeze({ type: 'heading', text: '整体理解' }),
  Object.freeze({
    type: 'trajectory',
    steps: Object.freeze(['风起', '行走', '落叶碎', '停步', '回首', '日暮', '归途']),
  }),
  Object.freeze({
    type: 'paragraph',
    text: '它最动人的地方，在于没有停留在“自古悲秋”的感伤里。诗中的人确实迟到、遗憾、无法追回，但结尾仍然重新迈步。归途因此既有失落，也保留了继续生活的力量。',
  }),
  Object.freeze({ type: 'paragraph', text: '全诗最核心的一句话可以概括为：' }),
  Object.freeze({ type: 'quote', lines: Object.freeze(['秋真正写的不是落叶，而是回头时才发现，许多事情已经晚了。']) }),
]);
