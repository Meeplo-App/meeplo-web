// Reparte las 64 combinaciones del quiz entre los 14 meeples: cada combinación va al color con
// más afinidad (los puntos de src/quiz.ts) sin que ningún color tenga más de 5 ni menos de 4.
// Es una asignación óptima (algoritmo húngaro), así que el resultado es fijo.
//   node scripts/tabla.mjs           → revisa que RESULT_TABLE en src/quiz.ts esté al día
//   node scripts/tabla.mjs --imprime → imprime la tabla nueva para pegarla
import { QUESTIONS, RESULT_ORDER, RESULT_TABLE } from '../src/quiz.ts';

const combos = [];
for (let a = 0; a < 4; a++) for (let b = 0; b < 4; b++) for (let c = 0; c < 4; c++) combos.push([a, b, c]);
const score = (combo, color) => combo.reduce((s, ans, i) => s + (QUESTIONS[i].options[ans].points[color] || 0), 0);

// Columnas: 5 lugares por color (70). Filas: las 64 combinaciones + 6 de relleno que solo caben en
// un 5.º lugar; así los cuatro primeros lugares de cada color se llenan con combinaciones reales.
const slots = [];
RESULT_ORDER.forEach((color) => { for (let k = 0; k < 5; k++) slots.push({ color, fifth: k === 4 }); });
const cost = combos.map((cb) => slots.map((sl) => -score(cb, sl.color)));
for (let d = 0; d < slots.length - combos.length; d++) cost.push(slots.map((sl) => (sl.fifth ? 0 : 1e6)));

// Algoritmo húngaro para n filas ≤ m columnas (e-maxx).
function hungarian(a) {
  const n = a.length, m = a[0].length, INF = 1e9;
  const u = Array(n + 1).fill(0), v = Array(m + 1).fill(0), p = Array(m + 1).fill(0), way = Array(m + 1).fill(0);
  for (let i = 1; i <= n; i++) {
    p[0] = i; let j0 = 0;
    const minv = Array(m + 1).fill(INF), used = Array(m + 1).fill(false);
    do {
      used[j0] = true; const i0 = p[j0]; let delta = INF, j1 = 0;
      for (let j = 1; j <= m; j++) if (!used[j]) {
        const cur = a[i0 - 1][j - 1] - u[i0] - v[j];
        if (cur < minv[j]) { minv[j] = cur; way[j] = j0; }
        if (minv[j] < delta) { delta = minv[j]; j1 = j; }
      }
      for (let j = 0; j <= m; j++) if (used[j]) { u[p[j]] += delta; v[j] -= delta; } else minv[j] -= delta;
      j0 = j1;
    } while (p[j0] !== 0);
    do { const j1 = way[j0]; p[j0] = p[j1]; j0 = j1; } while (j0);
  }
  const row = Array(n);
  for (let j = 1; j <= m; j++) if (p[j]) row[p[j] - 1] = j - 1;
  return row;
}

const table = hungarian(cost).slice(0, combos.length).map((j) => slots[j].color);
const per = Object.fromEntries(RESULT_ORDER.map((k) => [k, []]));
table.forEach((color, i) => per[color].push(combos[i].map((x) => x + 1).join('') + '(' + score(combos[i], color) + ')'));
for (const [k, v] of Object.entries(per)) console.log(k.padEnd(12), v.length, v.join(' '));

const sizes = Object.values(per).map((v) => v.length);
const balanced = Math.min(...sizes) >= 4 && Math.max(...sizes) <= 5;
if (process.argv.includes('--imprime')) {
  console.log('\nexport const RESULT_TABLE = [\n' + RESULT_ORDER.map(() => '').slice(0, 0).join('') +
    Array.from({ length: 16 }, (_, r) => '  ' + table.slice(r * 4, r * 4 + 4).map((c) => "'" + c + "'").join(', ') + ',').join('\n') + '\n];');
  process.exit(balanced ? 0 : 1);
}
const same = JSON.stringify(table) === JSON.stringify(RESULT_TABLE);
console.log(balanced ? 'Reparto parejo (4–5 por color).' : 'DESBALANCEADO');
console.log(same ? 'RESULT_TABLE al día.' : 'RESULT_TABLE NO coincide: corre con --imprime y pégala en src/quiz.ts.');
process.exit(balanced && same ? 0 : 1);
