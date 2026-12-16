/* global console, URL */
/** Regressão 16/12/2026: barra-pílula desproporcional e rótulo do
 * limite cortado ("75 8" em vez de 80). */
import { readFileSync } from 'node:fs';
import assert from 'node:assert';
const main = readFileSync(new URL('../src/main.ts', import.meta.url), 'utf8');
assert.ok(main.includes('viewBox="0 0 640 96"'), 'viewBox largo');
assert.ok(main.includes('m === 80 ? "end"'), 'rótulo 80 ancorado no fim');
console.log('design-gauge: OK');
