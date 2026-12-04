import type { CopyKey } from '../state'

/** The archive, sorted into topic paths. Every one of the 16 lessons sits in exactly one topic. */
export const TOPICS: { id: string; title: CopyKey; desc: CopyKey; outcome: CopyKey; colour: string; lessons: string[] }[] = [
  { id: 'scam', title: 'lms.t_scam', desc: 'lms.t_scam_d', outcome: 'lms.o_scam', colour: 'bg-[#00918f]', lessons: ['1-1', '1-2', '4-2'] },
  { id: 'ipon', title: 'lms.t_ipon', desc: 'lms.t_ipon_d', outcome: 'lms.o_ipon', colour: 'bg-[#8a5882]', lessons: ['1-3', '1-4', '2-2', '2-3'] },
  { id: 'budget', title: 'lms.t_budget', desc: 'lms.t_budget_d', outcome: 'lms.o_budget', colour: 'bg-[#274b7f]', lessons: ['2-1', '1-5', '4-1'] },
  { id: 'utang', title: 'lms.t_utang', desc: 'lms.t_utang_d', outcome: 'lms.o_utang', colour: 'bg-[#c4521a]', lessons: ['2-4'] },
  { id: 'invest', title: 'lms.t_invest', desc: 'lms.t_invest_d', outcome: 'lms.o_invest', colour: 'bg-[#c0141b]', lessons: ['3-1', '3-2', '3-3', '3-4', '4-3'] },
]
export const topicOf = (lessonId: string) => TOPICS.find(t => t.lessons.includes(lessonId))

/** Unang Hakbang: 4 weeks in S, E, X, Y order, one 3-minute lesson a week, one badge each. Learning, never amounts. */
export const DAYS: { id: string; lesson: string; step: CopyKey; badge: CopyKey }[] = [
  { id: 'd1', lesson: '1-2', step: 'hamon.d1', badge: 'lx.b_w1' }, // S: is this a scam?
  { id: 'd2', lesson: '2-2', step: 'hamon.d2', badge: 'lx.b_w2' }, // E: where to keep money you might need
  { id: 'd3', lesson: '3-1', step: 'hamon.d3', badge: 'lx.b_w3' }, // X: money with a purpose
  { id: 'd4', lesson: '4-2', step: 'hamon.d4', badge: 'lx.b_w4' }, // Y: no sure earnings
]
export const dayOf = (lessonId: string) => DAYS.find(d => d.lesson === lessonId)

/** Sample talks for the prototype (labelled as such on screen). Replays are filed under a topic. */
export const TALKS: { id: string; title: CopyKey; when: CopyKey; topic: string }[] = [
  { id: 'k1', title: 'lms.talk1', when: 'lms.when1', topic: 'ipon' },
  { id: 'k2', title: 'lms.talk2', when: 'lms.when2', topic: 'scam' },
  { id: 'k3', title: 'lms.talk3', when: 'lms.when3', topic: 'budget' },
]
