export type Pair = readonly [en: string, km: string];
export type Question = { prompt: Pair; correct: Pair; distractors: readonly [Pair, Pair]; explanation: Pair };
export type Lesson = { id: string; title: Pair; concept: Pair; task: Pair; model: Pair; questions: readonly [Question, Question]; source?: { name: string; url: string } };
export const q = (prompt: Pair, correct: Pair, wrong1: Pair, wrong2: Pair, explanation: Pair): Question => ({prompt,correct,distractors:[wrong1,wrong2],explanation});
export const lesson = (id: string, title: Pair, concept: Pair, task: Pair, model: Pair, first: Question, second: Question, source?: Lesson['source']): Lesson => ({id,title,concept,task,model,questions:[first,second],source});
