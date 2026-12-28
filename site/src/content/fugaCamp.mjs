import courses from './fugaCamp/courses.json' with { type: 'json' };

export const FUGA_CAMP_PATH = '/writing/fuga-trail-camp/';
export const FUGA_CAMP_TITLE = 'FUGA 大坡王训练营';
export const FUGA_CAMP_SUMMARY = '杭州站学员郭清枫整理的课程讲义、课件要点和上下山动作图解，附训练现场照片。';
export const FUGA_TECHNIQUE_PATH = `${FUGA_CAMP_PATH}technique/`;

export const FUGA_TOPICS = [
  { kind: 'courses', path: `${FUGA_CAMP_PATH}courses/`, title: '课程笔记', description: `共 ${courses.length} 节课，按周会和录播课查阅讲义、案例和课件要点。` },
  { kind: 'technique', path: FUGA_TECHNIQUE_PATH, title: '上下山基本功', description: '17 节动作图解，配合 9 个循环 GIF 练习上坡、呼吸和下坡。' },
  { kind: 'activation', path: `${FUGA_CAMP_PATH}activation/`, title: '跑前激活与专项训练', navTitle: '跑前激活', description: '3 个环节、13 个动作。从半跪平衡到转体跳和小碎步，逐步对照示范练习。' },
];

export const FUGA_COURSES = courses.map(record => ({
  kind: 'course',
  path: `${FUGA_CAMP_PATH}courses/${record.id}/`,
  title: record.title,
  description: record.summary,
  record,
}));
export const FUGA_COURSE_GROUPS = [
  { id: 'weekly', title: '线上周会', courses: FUGA_COURSES.filter(item => item.record.typeLabel !== '录播课') },
  { id: 'recorded', title: '录播课', courses: FUGA_COURSES.filter(item => item.record.typeLabel === '录播课') },
];
export const FUGA_CAMP_PAGES = [
  { kind: 'home', path: FUGA_CAMP_PATH, title: FUGA_CAMP_TITLE, description: FUGA_CAMP_SUMMARY },
  ...FUGA_TOPICS,
  ...FUGA_COURSES,
];

export function fugaCampSection(path) {
  return path.slice(FUGA_CAMP_PATH.length).replace(/\/$/, '') || undefined;
}
