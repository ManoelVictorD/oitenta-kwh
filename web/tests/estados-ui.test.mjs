// Estados da UI (A95) — guarda; exercício real no qa-visual (CI).
import { readFileSync } from "node:fs";
import { test } from "node:test";
import assert from "node:assert/strict";
const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
const main = readFileSync(new URL("../src/main.ts", import.meta.url), "utf8");
const qa = JSON.parse(readFileSync(new URL("../scripts/qa-visual.json", import.meta.url), "utf8"));
test("carregando: skeleton no #app", () => {
  assert.ok(html.includes('data-estado="carregando"'));
  assert.ok(qa.estados.bloquear.length > 0);
});
test("vazio: nenhum aparelho em uso", () => {
  assert.ok(main.includes('data-estado="vazio"'));
  assert.ok(qa.estados.vazio.esperarTexto.includes("Nenhum aparelho"));
});
test("erro: leitura manual fora da faixa", () => {
  assert.ok(main.includes('data-estado="erro"'));
  assert.ok(qa.estados.erro.esperarTexto.includes("Erro: informe a leitura"));
});
