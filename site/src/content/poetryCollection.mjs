import { AUTUMN_META } from './autumn.mjs';
import { NAN_QI_META } from './nanQi.mjs';
import { NIAN_META } from './nian.mjs';
import { SOLO_JOURNEY_META } from './soloJourney.mjs';
import { SNOW_FULL_TOWER_META } from './snowFullTower.mjs';

export const POETRY_COLLECTION_META = Object.freeze({
  title: '枫花雪月',
  author: '郭清枫',
  path: '/writing/feng-hua-xue-yue/',
  publishedAt: '2026-07-27',
  summary: '以枫、花、雪、月为意象，收录写于不同年月的诗。',
});

export const POETRY_COLLECTION_ENTRIES = Object.freeze([
  Object.freeze({
    slug: 'snow-full-tower',
    meta: SNOW_FULL_TOWER_META,
    featured: true,
    role: '卷首代表作',
    tone: 'snow',
  }),
  Object.freeze({
    slug: 'autumn',
    meta: AUTUMN_META,
    featured: false,
    role: '诗作',
    tone: 'autumn',
  }),
  Object.freeze({
    slug: 'solo-journey',
    meta: SOLO_JOURNEY_META,
    featured: false,
    role: '诗作',
    tone: 'snow-stop',
  }),
  Object.freeze({
    slug: 'nian',
    meta: NIAN_META,
    featured: false,
    role: '诗作',
    tone: 'moon-night',
  }),
  Object.freeze({
    slug: 'nan-qi',
    meta: NAN_QI_META,
    featured: false,
    role: '诗作',
    tone: 'water',
  }),
]);
