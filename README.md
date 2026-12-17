# Hotel Água das Araras — landing page

Uma landing page imersiva para o Hotel Água das Araras (Paraguaçu Paulista, SP). Ela usa fotos e vídeo oficiais, objetos 3D em WebGL e parallax, e leva o visitante às três conversões reais do hotel: a reserva de hospedagem (Omnibees), a compra do Day Use (loja oficial) e o pedido de orçamento de eventos (WhatsApp de eventos).

- Auditoria das informações, com fonte e status de cada uma: [`docs/auditoria/2026-12-17-matriz-de-auditoria.md`](docs/auditoria/2026-12-17-matriz-de-auditoria.md)
- Direção criativa e arquitetura: [`docs/superpowers/specs/2026-12-17-landing-agua-das-araras-design.md`](docs/superpowers/specs/2026-12-17-landing-agua-das-araras-design.md)
- Plano de implementação: [`docs/superpowers/plans/2026-12-17-landing-agua-das-araras.md`](docs/superpowers/plans/2026-12-17-landing-agua-das-araras.md)
- Relatório de validação: [`docs/validacao.md`](docs/validacao.md)

## Rodar

Requer Node 22 ou mais novo. O `ffmpeg` gera o vídeo do hero; sem ele o build funciona e o hero mostra a foto parada.

```bash
npm install
```

```bash
npm run dev
```

```bash
npm run build
```

O `build` gera um site 100% estático em `out/`, que pode ser hospedado em qualquer servidor de arquivos (inclusive a hospedagem atual do hotel). Antes de cada `dev`/`build`, `scripts/optimize-media.mjs` gera as imagens AVIF/WebP responsivas e o vídeo comprimido a partir dos originais em `assets/source/`. O script é incremental: a primeira execução leva alguns minutos.

```bash
npm start
```

Serve a pasta `out/` em http://localhost:3000.

## Testes

```bash
npm test
```

Testes unitários (Vitest): montagem das URLs da Omnibees e do WhatsApp, validade das datas e dos pacotes, integridade dos dados e das mídias, e SEO.

```bash
npm run build && npm run test:e2e
```

Testes de ponta a ponta (Playwright, no desktop, no tablet e no celular): reserva, Day Use, eventos, carrosséis, galeria e visualizador, menu, teclado, movimento reduzido, 3D, a arara (estações, desvio de CTAs e títulos, parada quando escondida), movimento de cada seção, ausência de erros no console, transbordamento em seis larguras de tela, redimensionamento no meio da página e estrutura acessível.

```bash
npm run lint && npm run typecheck
```

## Estrutura

```
assets/source/   fotos, marca e vídeo oficiais (originais)
scripts/         pipeline de mídia (sharp + ffmpeg) e mascot/ (vetorização da arara do logo)
src/app/         layout, página, metadados, sitemap e robots
src/sections/    as 12 seções da página, na ordem da narrativa
src/components/  primitivos de interface (diálogo, carrossel, visualizador, formulários, cabeçalho…)
src/three/       cenas WebGL: gotas d'água do hero e lâmina d'água da piscina
src/hooks/       preferências de movimento, hidratação, GSAP com limpeza automática e a fila de montagem no ócio
src/animations/  GSAP/ScrollTrigger e revelações
src/motion/      experiência de rolagem: profundidades, recortes, perspectiva e a linha do tempo com profundidade
src/mascot/      a arara da marca: estados, olhar, estações, desenho do SVG e o componente
src/data/        todo o conteúdo comercial, tipado e com a fonte de cada informação
src/lib/         reserva (Omnibees), WhatsApp e SEO
tests/           unit/ (Vitest) e e2e/ (Playwright)
```

## Regra de ouro: só informação confirmada

Todo texto comercial fica em `src/data/` e vem da auditoria. Os testes impedem que voltem ao site:

- a palavra "aquecida" (a piscina principal é em temperatura ambiente; só os ofurôs são a 32 °C);
- notas de avaliação sem data de conferência.

A capacidade do salão (até 700 pessoas) e os quatro depoimentos publicados no site oficial foram liberados pelo hotel em 17/12/2026. Os depoimentos são citados sem edição, com o rótulo de fonte que o hotel usa; um teste confere o texto.

Para publicar uma nota de avaliação, preencha `rating`, `scale`, `count` e `verifiedAt` em `src/data/reputation.ts`. Ela só aparece com os quatro campos preenchidos.

Os pacotes (`src/data/packages.ts`) somem sozinhos depois da data final, pelo relógio do visitante.

## Integrações (sem simulação)

| Ação | Destino |
|---|---|
| Reservar hospedagem | `book.omnibees.com/hotelresults?q=5501` com datas, adultos, crianças (e idades) e cupom, nos mesmos parâmetros do site oficial |
| Day Use | `vendas.aguadasararas.com.br` |
| Orçamento de eventos | formulário que monta a mensagem e abre o WhatsApp de eventos (18) 99776-5107 |
| Atendimento | WhatsApp (18) 99701-2121, recepção (18) 3361-2121, `reservas@aguadasararas.com.br` |
| Como chegar | Google Maps e Waze com as coordenadas oficiais |

## 3D, movimento e desempenho

- As gotas do hero e a lâmina d'água da piscina usam Three.js, carregado só quando necessário. Ficam desligadas sem GPU (renderização por software), com `prefers-reduced-motion`, em economia de dados, em conexão 2G/3G ou em aparelhos modestos. Nesses casos aparecem as fotos.
- O vídeo aéreo do hero segue a mesma regra. Quando pode tocar, um script inline começa o download já durante a leitura do HTML, sem esperar o JavaScript da página. A regra fica num só lugar: `isLiteEnvironment` em `src/hooks/useMotionPrefs.ts`.
- `?3d=force` força o 3D e `?3d=off` desliga (para depuração e testes).
- As animações de rolagem (GSAP/ScrollTrigger) são montadas quando o navegador fica ocioso.

## A arara da marca

A arara do logotipo espia pela borda direita em quatro momentos (topo, piscina, "Um dia" e convite final), observa o conteúdo, segue o cursor com o olhar, pisca e se esconde. É um SVG vetorizado do próprio logotipo (`public/mascot/arara.svg`), animado por `src/mascot/`. Para regenerá-lo a partir de `assets/source/brand/logo-preta.webp`:

```bash
python3 -m venv .venv && .venv/bin/pip install vtracer pillow numpy
```

```bash
.venv/bin/python scripts/mascot/vectorize-arara.py public/mascot/arara.raw.svg && npx svgo@3 --config scripts/mascot/svgo.config.mjs -i public/mascot/arara.raw.svg -o public/mascot/arara.svg && rm public/mascot/arara.raw.svg
```

Ela nunca cobre botões, títulos, o WhatsApp ou a barra de reserva (desvio automático), não aparece com movimento reduzido de forma animada (fica parada no topo e no final) e, no celular, só aparece no topo e no final.

## O que o hotel precisa confirmar antes de publicar

1. Capacidade de cada sala por formato (a do salão principal já foi liberada).
2. Notas e número atuais de avaliações no Google, Tripadvisor e Booking.
3. Perfil oficial do Facebook (`/AguaDasArarasHotel` ou `/aguadasararas`).
4. Condições para hospedagem com pets.
5. Situação da Maria Fumaça (só visitação ou passeios).
6. Originais das suítes em alta resolução (as atuais têm até 1000 px, vindas do motor de reservas) e fotos dos atrativos turísticos.
7. Horários do restaurante, se quiser exibi-los.
