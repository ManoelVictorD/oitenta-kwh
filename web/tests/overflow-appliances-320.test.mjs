/* global console, URL */
/** Regressão AUD-02 21/12/2026: em 320px label.appliance vazava até
 * 323px (overflow de 3px): grade minmax(280px, 1fr) numa coluna útil
 * de 236px (app padding 20px + painel padding 22px). */
import { readFileSync } from 'node:fs';
import assert from 'node:assert';
const css = readFileSync(new URL('../src/styles.css', import.meta.url), 'utf8');
assert.ok(css.includes('minmax(min(280px, 100%), 1fr)'), 'minimo da grade limitado a coluna');
assert.ok(!css.includes('minmax(280px, 1fr)'), 'sem minimo fixo de 280px');
assert.ok(/\.appliance \{[^}]*min-width: 0/.test(css), 'appliance pode encolher');
assert.ok(/\.appliance-name \{[^}]*min-width: 0/.test(css), 'nome pode encolher');
console.log('overflow-appliances-320: OK');
