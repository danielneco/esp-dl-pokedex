'use strict';
/**
 * Módulo: lógica da interface web da PokéEsp.
 *
 * São as funções puras da página servida pelo ESP32-S3 (o JavaScript que fica
 * embutido em INDEX_HTML, no app_main.cpp). Separadas aqui para poderem ser
 * testadas no computador, sem a placa.
 */

// Tipos da PokéAPI traduzidos para português, e a cor de cada um na interface.
const TIPO = {normal:'Normal',fire:'Fogo',water:'Água',grass:'Planta',electric:'Elétrico',ice:'Gelo',fighting:'Lutador',poison:'Venenoso',ground:'Terrestre',flying:'Voador',psychic:'Psíquico',bug:'Inseto',rock:'Pedra',ghost:'Fantasma',dragon:'Dragão',dark:'Sombrio',steel:'Aço',fairy:'Fada'};
const COR = {normal:'#8a8a6a',fire:'#e8631c',water:'#3b7de0',grass:'#4fa83d',electric:'#d4a90a',ice:'#52b8b8',fighting:'#b3281f',poison:'#913a91',ground:'#b8962f',flying:'#7d6fd6',psychic:'#e0457b',bug:'#8a9a14',rock:'#8c7a28',ghost:'#5c4880',dragon:'#4a1fd1',dark:'#5a4638',steel:'#7e7e9c',fairy:'#d878a0'};
const STAT = {hp:'HP',attack:'Ataque',defense:'Defesa','special-attack':'Atq. Esp.','special-defense':'Def. Esp.',speed:'Veloc.'};

// "Mr. Mime" -> "mr-mime", "Nidoran♀" -> "nidoran-f", "Farfetch'd" -> "farfetchd"
function toSlug(n) {
  return n.toLowerCase().replace('♀', '-f').replace('♂', '-m').replace(/é/g, 'e')
    .replace(/[.'’:]/g, '').replace(/\s+/g, '-').replace(/-+/g, '-').replace(/-$/, '');
}

// Escapa texto antes de colocá-lo em HTML.
function esc(s) {
  return String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
}

// Primeira letra maiúscula.
function cap(s) {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

// Confiança do modelo (0 a 1) em porcentagem inteira.
function percentual(conf) {
  return Math.round(conf * 100);
}

// Largura (em %) da barra de status. O valor base máximo na PokéAPI é 255.
function larguraBarra(base) {
  return Math.min(100, base / 255 * 100).toFixed(1);
}

// A PokéAPI entrega altura em decímetros e peso em hectogramas.
function formatarAltura(decimetros) { return (decimetros / 10).toFixed(1); }
function formatarPeso(hectogramas) { return (hectogramas / 10).toFixed(1); }

// Textos oficiais da PokéAPI vêm com quebras de linha e de página.
function limparTexto(t) {
  return t.replace(/[\n\f\r]+/g, ' ');
}

// Número da Pokédex com três dígitos: 6 -> "#006".
function numeroDex(id) {
  return '#' + String(id).padStart(3, '0');
}

// Rótulo desenhado sobre a caixa de detecção.
function rotuloDeteccao(nome, conf) {
  return `${nome} ${percentual(conf)}%`;
}

// Sprite pixelado da 1ª geração; se não houver, o sprite comum; por último, a arte oficial.
function escolherSprite(p) {
  const px = p?.sprites?.versions?.['generation-i']?.['red-blue']?.front_default || p?.sprites?.front_default || '';
  const url = px || p?.sprites?.other?.['official-artwork']?.front_default || '';
  return { url, pixelado: !!px };
}

// Converte a caixa do modelo (espaço de entrada de "size" pixels) para o canvas.
// Devolve null se a caixa for inválida ou ficar vazia depois do recorte.
function escalarCaixa(box, size, largura, altura) {
  if (!Array.isArray(box) || box.length !== 4) return null;
  const k = largura / (size || largura);
  let [x1, y1, x2, y2] = box.map(v => v * k);
  x1 = Math.max(0, x1); y1 = Math.max(0, y1);
  x2 = Math.min(largura, x2); y2 = Math.min(altura, y2);
  if (x2 <= x1 || y2 <= y1) return null;
  return { x1, y1, x2, y2 };
}

// Registro dos Pokémon já encontrados, salvo em um armazenamento tipo localStorage.
function criarRegistro(armazenamento, chave = 'pokeesp-reg') {
  let ids = new Set();
  try { ids = new Set(JSON.parse(armazenamento.getItem(chave) || '[]')); } catch (e) { /* começa vazio */ }
  return {
    registrar(id) {
      if (ids.has(id)) return false;
      ids.add(id);
      try { armazenamento.setItem(chave, JSON.stringify([...ids])); } catch (e) { /* segue sem salvar */ }
      return true;
    },
    total() { return ids.size; },
  };
}

module.exports = {
  TIPO, COR, STAT, toSlug, esc, cap, percentual, larguraBarra, formatarAltura, formatarPeso,
  limparTexto, numeroDex, rotuloDeteccao, escolherSprite, escalarCaixa, criarRegistro,
};
