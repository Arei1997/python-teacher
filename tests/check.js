// Checks that every line of code in every lesson can be explained. Run with: node tests/check.js
global.Notes = require('../explain.js');
const LESSONS = require('../lessons.js');
const problems = [];
LESSONS.forEach((lesson, a) => lesson.L.forEach((level, b) => {
  for (const src of [level.s, level.a, level.prog].filter(Boolean)) {
    const where = `lesson ${a + 1}, level ${b + 1}`;
    const pieces = Notes.tokens(src);
    if (pieces.map(p => p.s).join('') !== src) problems.push(`${where}: code was changed when split into pieces`);
    for (const p of pieces) {
      if (p.k === 'sp' || p.k === 'nl') continue;
      const card = Notes.token(pieces, p);
      if (!card || /does not know this name/.test(card.what) || /Ask Claude below/.test(card.under)) problems.push(`${where}: no explanation for ${p.s}`);
    }
    for (const line of src.split('\n').filter(l => l.trim())) {
      if (!Notes.read(line)) problems.push(`${where}: no plain English for ${line.trim()}`);
      if (!Notes.pseudo(line)) problems.push(`${where}: no pseudocode for ${line.trim()}`);
    }
  }
}));
// Lesson 3 onwards: the steps need their parts, and one Build piece must not belong
LESSONS.forEach((lesson, a) => lesson.L.filter(l => l.steps).forEach(l => {
  const need = { Remember: 'q', Predict: 'g', Watch: 'prog', Build: 'trap', Write: 'm', 'Use it': 'use' };
  for (const step of l.steps) if (!l[need[step]]) problems.push(`lesson ${a + 1}, ${l.f}: the ${step} step has no ${need[step]}`);
  if (l.trap && !(Notes.read(l.trap) && Notes.pseudo(l.trap))) problems.push(`${l.f}: no explanation for the extra piece`);
  if (l.trap && l.prog.split('\n').includes(l.trap)) problems.push(`${l.f}: the piece that should not belong is in the program`);
  if (l.steps.includes('Predict') && !l.ask && l.g[0][0] !== l.out) problems.push(`${l.f}: the right guess is not what the program prints`);
  for (const q of l.q || []) if (q.o.length !== q.r.length || !(q.a in q.o)) problems.push(`${l.f}: a question is missing a reply`);
}));
if (problems.length) { console.error(problems.join('\n')); process.exit(1); }
console.log('Every line in every lesson has an explanation.');
