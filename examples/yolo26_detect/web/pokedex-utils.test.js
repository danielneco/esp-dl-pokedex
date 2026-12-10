'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const U = require('./pokedex-utils');

// ---------- toSlug: nome do Pokémon -> endereço da PokéAPI ----------
test('toSlug: nome simples vira minúsculo', () => {
  assert.equal(U.toSlug('Pikachu'), 'pikachu');
});
test('toSlug: remove o ponto e troca o espaço por hífen (Mr. Mime)', () => {
  assert.equal(U.toSlug('Mr. Mime'), 'mr-mime');
});
test('toSlug: símbolos de gênero viram sufixos (Nidoran)', () => {
  assert.equal(U.toSlug('Nidoran♀'), 'nidoran-f');
  assert.equal(U.toSlug('Nidoran♂'), 'nidoran-m');
});
test("toSlug: remove o apóstrofo (Farfetch'd)", () => {
  assert.equal(U.toSlug("Farfetch'd"), 'farfetchd');
});
test('toSlug: não repete hífens nem deixa hífen no final', () => {
  assert.equal(U.toSlug('Mr.  Mime'), 'mr-mime');
  assert.equal(U.toSlug('Pikachu-'), 'pikachu');
});

// ---------- esc e cap ----------
test('esc: escapa os caracteres especiais de HTML', () => {
  assert.equal(U.esc('<b>"a" & \'b\'</b>'), '&lt;b&gt;&quot;a&quot; &amp; &#39;b&#39;&lt;/b&gt;');
});
test('esc: aceita número e devolve texto', () => {
  assert.equal(U.esc(25), '25');
});
test('cap: primeira letra maiúscula e texto vazio', () => {
  assert.equal(U.cap('charizard'), 'Charizard');
  assert.equal(U.cap(''), '');
});

// ---------- números exibidos na tela ----------
test('percentual: arredonda a confiança para inteiro', () => {
  assert.equal(U.percentual(0.87), 87);
  assert.equal(U.percentual(0.876), 88);
  assert.equal(U.percentual(0.2), 20);
});
test('larguraBarra: respeita os limites de 0 a 100', () => {
  assert.equal(U.larguraBarra(0), '0.0');
  assert.equal(U.larguraBarra(255), '100.0');
  assert.equal(U.larguraBarra(300), '100.0');
});
test('larguraBarra: calcula com uma casa decimal', () => {
  assert.equal(U.larguraBarra(78), '30.6');
  assert.equal(U.larguraBarra(109), '42.7');
});
test('formatarAltura e formatarPeso: convertem as unidades da PokéAPI', () => {
  assert.equal(U.formatarAltura(17), '1.7');
  assert.equal(U.formatarAltura(5), '0.5');
  assert.equal(U.formatarPeso(905), '90.5');
});
test('numeroDex: completa com zeros até três dígitos', () => {
  assert.equal(U.numeroDex(6), '#006');
  assert.equal(U.numeroDex(25), '#025');
  assert.equal(U.numeroDex(151), '#151');
});
test('limparTexto: troca quebras de linha e de página por espaço', () => {
  assert.equal(U.limparTexto('Spits fire\nthat\fis hot\r\n\nenough.'), 'Spits fire that is hot enough.');
});
test('rotuloDeteccao: junta o nome e a confiança em porcentagem', () => {
  assert.equal(U.rotuloDeteccao('Charizard', 0.87), 'Charizard 87%');
});

// ---------- tipos, cores e status ----------
test('tipos: os 18 tipos têm tradução e cor válida', () => {
  const tipos = Object.keys(U.TIPO);
  assert.equal(tipos.length, 18);
  assert.deepEqual(Object.keys(U.COR).sort(), tipos.slice().sort());
  assert.equal(U.TIPO.fire, 'Fogo');
  for (const c of Object.values(U.COR)) assert.match(c, /^#[0-9a-f]{6}$/i);
});
test('STAT: os seis status têm rótulo em português', () => {
  assert.equal(Object.keys(U.STAT).length, 6);
  assert.equal(U.STAT.attack, 'Ataque');
  assert.equal(U.STAT['special-defense'], 'Def. Esp.');
});

// ---------- escolha do sprite ----------
test('escolherSprite: prefere o sprite pixelado da 1ª geração', () => {
  const p = { sprites: {
    front_default: 'comum.png',
    other: { 'official-artwork': { front_default: 'arte.png' } },
    versions: { 'generation-i': { 'red-blue': { front_default: 'gen1.png' } } } } };
  assert.deepEqual(U.escolherSprite(p), { url: 'gen1.png', pixelado: true });
});
test('escolherSprite: cai para o sprite comum, depois para a arte oficial e depois para vazio', () => {
  assert.deepEqual(U.escolherSprite({ sprites: { front_default: 'comum.png' } }), { url: 'comum.png', pixelado: true });
  assert.deepEqual(U.escolherSprite({ sprites: { other: { 'official-artwork': { front_default: 'arte.png' } } } }), { url: 'arte.png', pixelado: false });
  assert.deepEqual(U.escolherSprite({}), { url: '', pixelado: false });
});

// ---------- caixa de detecção ----------
test('escalarCaixa: sem mudança de escala quando o modelo e o canvas têm o mesmo tamanho', () => {
  assert.deepEqual(U.escalarCaixa([70, 50, 260, 290], 320, 320, 320), { x1: 70, y1: 50, x2: 260, y2: 290 });
});
test('escalarCaixa: amplia a caixa quando o canvas é maior que a entrada do modelo', () => {
  assert.deepEqual(U.escalarCaixa([10, 20, 100, 120], 160, 320, 320), { x1: 20, y1: 40, x2: 200, y2: 240 });
});
test('escalarCaixa: recorta nas bordas e rejeita caixas inválidas', () => {
  assert.deepEqual(U.escalarCaixa([-10, -5, 400, 400], 320, 320, 320), { x1: 0, y1: 0, x2: 320, y2: 320 });
  assert.equal(U.escalarCaixa([100, 100, 100, 200], 320, 320, 320), null);
  assert.equal(U.escalarCaixa([1, 2, 3], 320, 320, 320), null);
  assert.equal(U.escalarCaixa(undefined, 320, 320, 320), null);
});

// ---------- registro da Pokédex ----------
function memoria(inicial = {}) {
  const dados = { ...inicial };
  return { getItem: k => (k in dados ? dados[k] : null), setItem: (k, v) => { dados[k] = v; }, dados };
}
test('criarRegistro: só o primeiro registro de cada Pokémon é novo', () => {
  const r = U.criarRegistro(memoria());
  assert.equal(r.registrar(25), true);
  assert.equal(r.registrar(25), false);
  assert.equal(r.registrar(6), true);
  assert.equal(r.total(), 2);
});
test('criarRegistro: salva e recarrega do armazenamento', () => {
  const m = memoria();
  U.criarRegistro(m).registrar(25);
  assert.equal(m.dados['pokeesp-reg'], '[25]');
  const outro = U.criarRegistro(m);
  assert.equal(outro.total(), 1);
  assert.equal(outro.registrar(25), false);
});
test('criarRegistro: ignora dados corrompidos e falha ao salvar', () => {
  assert.equal(U.criarRegistro(memoria({ 'pokeesp-reg': 'lixo' })).total(), 0);
  assert.equal(U.criarRegistro(memoria({ 'pokeesp-reg': '5' })).total(), 0);
  const semEspaco = { getItem: () => null, setItem: () => { throw new Error('cheio'); } };
  assert.equal(U.criarRegistro(semEspaco).registrar(1), true);
});
