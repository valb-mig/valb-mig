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

O workflow `Profile` roda todo dia às 6h de Brasília. As imagens vão para o branch `output`, sempre num commit só, e o `README.md` só muda quando a lista de projetos muda.

## Limites do README

- Link dentro de SVG não funciona. Cada área clicável é uma imagem com link, e as fatias ficam coladas lado a lado.
- Um card que atravessa linhas do bento sai em duas ou três fatias do mesmo desenho.
- `backdrop-filter` não roda em SVG. O vidro dos cards é uma cópia borrada da imagem.
- A escala por tamanho de tela usa o descritor de densidade do `srcset` (`1.31x`), porque `width` não aceita media query.

## Créditos

- Ícones das linguagens: [Nonicons](https://github.com/yamatsum/nonicons), MIT.
- Letra de giz: Covered By Your Grace, de Kimberly Geswein, SIL Open Font License 1.1, convertida em curvas em `src/data/chalk.json`.
- Medidas de texto em `src/data/widths.json`: Noto Sans, SIL Open Font License 1.1.
