// The course: generated into content/syllabus.json from the Nov 29 research of Sir Vince's and SEDPI's public material.
import data from '../content/syllabus.json'
import type { SexyLetter } from '../components/ui'
import type { Txt } from '../state'

export type Question = { q: string; options: string[]; correct: number; why: string }
export type CourseLesson = { id: string; title: Txt; video: string; source: string; points: string[]; practice: Question[] }
export type Unit = { id: string; letter: SexyLetter; title: Txt; badge: Txt; lessons: CourseLesson[]; quiz: Question[] }

export const units = data.units as Unit[]
export const lessons = units.flatMap(u => u.lessons.map(l => ({ ...l, unit: u })))
export const lessonById = (id?: string) => lessons.find(l => l.id === id)
export const nextLesson = (done: string[]) => lessons.find(l => !done.includes(l.id)) ?? lessons[0]
export const doneCount = (done: string[]) => lessons.filter(l => done.includes(l.id)).length
export const thumb = (videoId: string) => `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`
