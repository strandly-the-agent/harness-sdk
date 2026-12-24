import { CASES } from './cases.ts'
for (const c of CASES) {
  const pos = c.facts.map((f) => c.content.indexOf(f))
  const counts = c.facts.map((f) => c.content.split(f).length - 1)
  console.log(c.id.padEnd(14), 'chars', c.content.length, 'lines', c.content.split('\n').length, 'pos', pos.join(','), 'counts', counts.join(','), 'inQ', c.facts.filter((f) => c.question.includes(f)).join('|'))
}
