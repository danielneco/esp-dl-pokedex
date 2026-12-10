# Testes unitários da PokéEsp

**Módulo testado:** lógica da interface web da Pokédex (`pokedex-utils.js`).
São as funções puras da página que o ESP32-S3 serve ao navegador: normalização do
nome para a PokéAPI, formatação de altura, peso e barras de status, escolha do
sprite, conversão da caixa de detecção para o canvas e registro dos Pokémon já
encontrados.

**Ferramenta:** executor de testes nativo do Node.js (`node:test` e `node:assert`).
Não precisa instalar nenhuma biblioteca.

**Testes:** 25, em `pokedex-utils.test.js`.

| Função | Testes |
|---|---|
| `toSlug` | 5 |
| `esc`, `cap` | 3 |
| `percentual`, `larguraBarra`, `formatarAltura/Peso`, `numeroDex`, `limparTexto`, `rotuloDeteccao` | 7 |
| `TIPO`, `COR`, `STAT` | 2 |
| `escolherSprite` | 2 |
| `escalarCaixa` | 3 |
| `criarRegistro` | 3 |

## Passo a passo para rodar

1. Instale o Node.js (versão 18 ou mais nova).
   - Fedora: `sudo dnf install nodejs`
   - Ubuntu/Debian: `sudo apt install nodejs npm`
   - Windows/macOS: baixe em https://nodejs.org
2. Baixe o repositório e entre na pasta dos testes:
   ```bash
   git clone https://github.com/danielneco/esp-dl-pokedex.git
   cd esp-dl-pokedex/examples/yolo26_detect/web
   ```
3. Rode os testes:
   ```bash
   npm test
   ```
   (ou, sem o npm, `node --test`)
4. O resultado esperado termina com `# tests 25`, `# pass 25` e `# fail 0`.

Para rodar um único teste pelo nome: `node --test --test-name-pattern="toSlug"`.

## Como rodar com a aplicação

Os testes rodam no computador, sem a placa. Para ver a aplicação funcionando com
as mesmas funções:

1. Preencha o Wi-Fi em `main/credentials.h` (copie de `credentials.example.h`).
2. Compile e grave na placa: `idf.py set-target esp32s3` e depois `idf.py build flash monitor`.
3. Abra no navegador o IP mostrado no monitor serial (`http://IP`), aponte a câmera
   para um Pokémon e toque em **Analisar**.

As funções de `pokedex-utils.js` são as mesmas que a página usa nessa tela (o
JavaScript fica embutido em `INDEX_HTML`, no `app_main.cpp`).
