// Validates the Quiz Master question bank in index.html.
// Usage: node tools/check_questions.js [expectedMinimumCount]
const fs = require('fs');
const html = fs.readFileSync(__dirname + '/../index.html', 'utf8');
const start = html.indexOf('const COUNTRY_RAW'), end = html.indexOf('const BOT_LEVELS');
if (start < 0 || end < 0) { console.error('Could not find question data'); process.exit(1); }
eval(html.slice(start, end).replace(/^const /gm, 'var '));
const CATS = ['India','History','World','Nature','Animals','Space','Physics','Chemistry','Biology','Maths','Reasoning','Spirituality','Polity','Economy','Environment','Culture','Current Affairs'];
let errors = 0; const seen = new Set(); const byCat = {}; const hard = {};
OLY.forEach((q, i) => {
  const where = '#' + i + ' "' + (q.q || '').slice(0, 60) + '"';
  if (!CATS.includes(q.c)) { console.error('Bad category', where, q.c); errors++; }
  if (!q.q || !q.e) { console.error('Missing question/explanation', where); errors++; }
  if (!Array.isArray(q.o) || q.o.length !== 4 || new Set(q.o).size !== 4) { console.error('Need 4 unique options', where); errors++; }
  if (!(q.a >= 0 && q.a <= 3)) { console.error('Bad answer index', where); errors++; }
  if (q.d !== undefined && q.d !== 2) { console.error('d must be 2 or absent', where); errors++; }
  if (q.y !== undefined && q.y !== 1) { console.error('y must be 1 or absent', where); errors++; }
  if (q.w !== undefined && !/^\d{4}-\d{2}-\d{2}$/.test(q.w)) { console.error('w must be a YYYY-MM-DD date (news week)', where); errors++; }
  if (q.c === 'Current Affairs' && !q.w) { console.error('Current Affairs questions need w (the NEWS date they belong to)', where); errors++; }
  if (q.w && !NEWS.some(n => n.d === q.w)) { console.error('No NEWS card with date', q.w, where); errors++; }
  const key = (q.q || '').toLowerCase().replace(/[^a-z0-9]/g, '');
  if (seen.has(key)) { console.error('Duplicate question', where); errors++; }
  seen.add(key);
  byCat[q.c] = (byCat[q.c] || 0) + 1; if (q.d === 2) hard[q.c] = (hard[q.c] || 0) + 1;
});
// News cards, reading passages and ethics cards (Civil Services Foundation)
const nd = new Set();
NEWS.forEach((n, i) => { const w = 'NEWS #' + i;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(n.d || '') || !n.t || !n.b || !n.src || !n.e) { console.error(w, 'needs d (YYYY-MM-DD), e, t, b, src'); errors++; }
  if (nd.has(n.d)) { console.error(w, 'duplicate date', n.d); errors++; } nd.add(n.d); });
PASSAGES.forEach((P, i) => { const w = 'PASSAGE #' + i + ' ' + P.t;
  if (!P.t || !P.p || !Array.isArray(P.qs) || P.qs.length !== 3) { console.error(w, 'needs t, p and exactly 3 qs'); errors++; return; }
  P.qs.forEach(x => { if (!x.q || !x.e || !Array.isArray(x.o) || x.o.length !== 4 || new Set(x.o).size !== 4 || !(x.a >= 0 && x.a <= 3)) { console.error(w, 'bad question', x.q); errors++; } }); });
ETHICS.forEach((E, i) => { if (!E.t || !E.s || !Array.isArray(E.q) || !E.q.length) { console.error('ETHICS #' + i, 'needs t, s, q[]'); errors++; } });
console.log('News', NEWS.length, '| Passages', PASSAGES.length, '| Ethics', ETHICS.length);
const min = Number(process.argv[2] || 0);
if (OLY.length < min) { console.error('Expected at least', min, 'questions, found', OLY.length); errors++; }
console.log('Total', OLY.length, '| Challenge', Object.values(hard).reduce((a, b) => a + b, 0));
console.log('By topic', JSON.stringify(byCat));
console.log('Challenge by topic', JSON.stringify(hard));
if (errors) { console.error(errors, 'problem(s) found'); process.exit(1); }
console.log('OK');
