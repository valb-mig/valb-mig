# Desenvolvimento

O `README.md` deste repositório é o perfil do GitHub e é gerado: não edite à mão.

```sh
pnpm install
pnpm check
pnpm test
pnpm build
```

`pnpm build` escreve o `README.md` e as imagens em `dist/`. Precisa de Node 26 e do ImageMagick.

## De onde vem cada coisa

| Parte | Fonte |
|---|---|
| Nome, projetos, imagens, linguagens | [cortex.public](https://github.com/valb-mig/cortex.public) |
| Tempo de carreira | primeiro commit encontrado na busca do GitHub |
| Gráfico | calendário público de contribuições |
| Foto, lista de ferramentas, zoom de cada card | `assets/` e `src/profile.ts` |

O primeiro projeto de `featured.json` é o destaque. Os sete seguintes formam o bento, e os que não têm imagem ficam nos cards pequenos.

## Publicação

O workflow `Profile` roda de hora em hora, no minuto 10: o que muda no cortex.public aparece no perfil na rodada seguinte, e a de meia-noite no Recife vira o dia. Para não esperar: `gh workflow run profile.yml`. As imagens vão para o branch `output`, sempre num commit só, e o `README.md` só muda quando a lista de projetos muda.

## Temas sazonais

A data escolhe o tema em `src/core/season.ts`, no horário do Recife. O tema muda só o topo: enfeite na foto, gráfico e um recado de giz. Cada tema é um arquivo em `src/ui/season/`.

| Tema | Quando |
|---|---|
| `newyear` | 27/12 a 02/01 |
| `carnival` | sábado a quarta de cinzas, pela conta da Páscoa |
| `easter` | sexta-feira santa a domingo |
| `june` | 01/06 a 29/06 |
| `code` | aniversário do primeiro commit |
| `coder` | dia 256 do ano |
| `halloween` | 31/10 |
| `christmas` | 01/12 a 26/12 |
| `birthday` | 07/05, só o enfeite da foto; convive com qualquer tema |

Para ver um dia qualquer: `TODAY=2027-06-24 pnpm build`.

## Música

O `machine.cortex` captura a música, o `sys.cortex` envia para `POST /api/music` e a faixa do README é o `GET` da mesma rota, na Vercel. Só entra música tocando: pausa e parada não mudam nada. A música atual fica no Runtime Cache da Vercel, sem banco. O README não aceita link que muda, então `GET /api/song` redireciona para a música atual.

`MUSIC_TOKEN`, na Vercel, é o mesmo valor de `CORTEX_LIVE_TOKEN` no `sys.cortex`.

## Limites do README

- Link dentro de SVG não funciona. Cada área clicável é uma imagem com link, e as fatias ficam coladas lado a lado.
- Um card que atravessa linhas do bento sai em duas ou três fatias do mesmo desenho.
- `backdrop-filter` não roda em SVG. O vidro dos cards é uma cópia borrada da imagem.
- A escala por tamanho de tela usa o descritor de densidade do `srcset` (`1.31x`), porque `width` não aceita media query. O proxy do GitHub quebra esse descritor em imagem de fora, por isso a faixa de música recebe `shrink` na URL.

## Créditos

- Ícones das linguagens: [Nonicons](https://github.com/yamatsum/nonicons), MIT.
- Letra de giz: Covered By Your Grace, de Kimberly Geswein, SIL Open Font License 1.1, convertida em curvas em `src/data/chalk.json`.
- Medidas de texto em `src/data/widths.json`: Noto Sans, SIL Open Font License 1.1.
