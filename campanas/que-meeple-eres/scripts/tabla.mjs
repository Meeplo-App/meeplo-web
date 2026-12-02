// Reparte las 4096 combinaciones del quiz (6 preguntas × 4 respuestas) entre los 14 meeples.
// Cada combinación va al color con más puntos (src/quiz.ts) más un ajuste por color, BIAS, que este
// script calcula para que todos los colores salgan parecido. Es determinista: mismo quiz, mismo BIAS.
//   node scripts/tabla.mjs           → revisa que BIAS en src/quiz.ts esté al día y el reparto parejo
//   node scripts/tabla.mjs --imprime → calcula e imprime el BIAS nuevo para pegarlo
import { QUESTIONS, RESULT_ORDER, BIAS, scoreFor } from '../src/quiz.ts';

const N = QUESTIONS.length;
const combos = [];
for (let k = 0; k < 4 ** N; k++) combos.push(Array.from({ length: N }, (_, i) => Math.floor(k / 4 ** (N - 1 - i)) % 4));
const scores = combos.map((cb) => RESULT_ORDER.map((c) => scoreFor(cb, c)));
const target = combos.length / RESULT_ORDER.length;

function assign(bias) {
  const count = Array(RESULT_ORDER.length).fill(0);
  for (const sc of scores) {
    let best = 0, top = -Infinity;
    sc.forEach((v, j) => { const w = v + bias[j]; if (w > top + 1e-9) { top = w; best = j; } });
    count[best]++;
  }
  return count;
}
const spread = (count) => (Math.max(...count) - Math.min(...count)) / target;

if (process.argv.includes('--imprime')) {
  // Búsqueda por coordenadas: prueba mover el ajuste de cada color y se queda con lo que más empareja
  // (suma de cuadrados de la diferencia contra el objetivo). Pasos de 0.01 para que el redondeo no cambie nada.
  const cost = (count) => count.reduce((a, n) => a + (n - target) ** 2, 0);
  let bias = Array(RESULT_ORDER.length).fill(0);
  let cur = cost(assign(bias));
  for (const step of [1, 0.5, 0.25, 0.1, 0.05, 0.02, 0.01, 0.005]) {
    for (let round = 0, moved = true; moved && round < 200; round++) {
      moved = false;
      for (let j = 0; j < bias.length; j++) {
        for (const d of [-4, -3, -2, -1, 1, 2, 3, 4]) {
          const b = bias.slice(); b[j] = Math.round((b[j] + d * step) * 1000) / 1000;
          const c = cost(assign(b));
          if (c < cur) { cur = c; bias = b; moved = true; }
        }
      }
    }
  }
  const best = { bias };
  const rounded = best.bias.map((b) => Math.round(b * 1000) / 1000);
  const count = assign(rounded);
  RESULT_ORDER.forEach((c, j) => console.log(c.padEnd(12), String(count[j]).padStart(4), (rounded[j] >= 0 ? '+' : '') + rounded[j].toFixed(3)));
  console.log('\nexport const BIAS: Record<string, number> = {\n' + RESULT_ORDER.map((c, j) => `  ${c}: ${rounded[j]},`).join('\n') + '\n};');
  process.exit(0);
}

const bias = RESULT_ORDER.map((c) => BIAS[c] || 0);
const count = assign(bias);
RESULT_ORDER.forEach((c, j) => console.log(c.padEnd(12), String(count[j]).padStart(4), (count[j] / combos.length * 100).toFixed(1) + ' %'));
const s = spread(count);
const ok = s <= 0.25;
console.log(`\nObjetivo ${target.toFixed(0)} por color; diferencia entre el que más y el que menos: ${(s * 100).toFixed(0)} %.`);
console.log(ok ? 'Reparto parejo.' : 'DESBALANCEADO: corre con --imprime y pega el BIAS nuevo en src/quiz.ts.');
process.exit(ok ? 0 : 1);
