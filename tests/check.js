// Checks that every line of code in every lesson can be explained. Run with: node tests/check.js
global.Notes = require('../explain.js');
const LESSONS = require('../lessons.js');
const problems = [];
LESSONS.forEach((lesson, a) => lesson.L.forEach((level, b) => {
  for (const src of [level.s, level.a].filter(Boolean)) {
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
if (problems.length) { console.error(problems.join('\n')); process.exit(1); }
console.log('Every line in every lesson has an explanation.');
