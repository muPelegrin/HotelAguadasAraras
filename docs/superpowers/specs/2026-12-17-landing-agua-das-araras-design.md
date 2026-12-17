# Landing page Hotel Água das Araras — Direção criativa e arquitetura

Base factual: `docs/auditoria/2026-12-17-matriz-de-auditoria.md`. Nenhuma informação fora da matriz entra no site.

## 1. Intenção

O hotel quer converter visitantes em hóspedes, compradores de Day Use e clientes de eventos, com uma experiência
que pareça conhecer o hotel antes de chegar. Os públicos são famílias do interior paulista e do norte do Paraná,
casais, empresas e organizadores de eventos. Há três conversões, cada uma ligada a um canal oficial real:
Omnibees (hospedagem), vendas.aguadasararas.com.br (Day Use) e WhatsApp de eventos.

**Objetivos**: identidade própria derivada do logotipo e das fotos; narrativa contínua; 3D e parallax com propósito;
desempenho alto em celular; dados 100% rastreáveis.

**Não objetivos**: sistema de reservas próprio; CMS; multilíngue; blog.

**Antiobjetivos** (fracasso mesmo que funcione): qualquer dado inventado; depoimento sem fonte; foto que não seja do
hotel representando o hotel; 3D com cara de brinquedo; animação que atrapalhe ler, rolar ou reservar; mobile como
versão reduzida do desktop.

## 2. Conceito — "Um dia sob as árvores"

O hotel vive de três coisas que aparecem em todas as fotos: **a mata alta** que cobre o terreno, **a água** (a
piscina azul-cobalto e os ofurôs de madeira) e **a arara** da marca, cujas penas vão do amarelo-sol ao vermelho e do
azul ao verde. A página é contada como um dia no hotel: manhã na sombra das árvores, meio-dia na piscina, tarde no
ofurô, entardecer refletido na água, noite à beira da piscina. As fotos oficiais trazem o horário em que foram feitas
(10:40, 16:09, 17:21, 18:54, 19:00…), o que permite usar horários reais em vez de numeração decorativa.

**O elemento memorável (onde gastamos a ousadia)**: a galeria "Um dia no Água das Araras", uma seção fixada com
rolagem horizontal em que o fundo atravessa a paleta da arara conforme o horário de cada foto: verde da manhã, azul do
meio-dia, amarelo da tarde, laranja e vermelho do entardecer e azul profundo da noite. O resto da página é contido e
disciplinado.

**Os dois momentos 3D (WebGL, Three.js)**:

1. **Gotas d'água no hero**: algumas gotas com material físico (transmissão, IOR 1,33, espessura, reflexo
   especular) flutuam à frente do vídeo aéreo real e refratam a imagem que está atrás delas. Reagem ao cursor ou ao
   giroscópio com inércia. Função: a primeira palavra da marca é "Água", e as gotas dão profundidade à primeira dobra.
2. **Lâmina d'água interativa na seção Lazer**: a foto aérea real da piscina recebe uma simulação de ondas (equação
   de onda em ping-pong de render targets). O cursor ou o toque cria ondulações, com refração da própria foto e brilho
   especular. Função: deixar o visitante "tocar" a atração principal e reforçar que a piscina é real.

Não haverá arara 3D: um modelo realista exigiria um GLB licenciado que não está disponível, e uma versão procedural
ficaria abaixo do padrão exigido. A arara aparece só no logotipo original, sem alterações.

## 3. Sistema visual

### Cor (derivada do logotipo e das fotos)

| Token | Hex | Origem e uso |
|---|---|---|
| `--mata` | `#0F2A22` | sombra da copa das árvores. Fundos escuros (Eventos, rodapé), texto sobre claro |
| `--folha` | `#2E7A4E` | folha do logotipo. Detalhes, estados ativos |
| `--piscina` | `#0A5FA8` | azul-cobalto da piscina. Links, destaques de água |
| `--onda` | `#7CC3E8` | onda azul do lettering. Sobre fundos escuros |
| `--arara` | `#C83D17` | cabeça da arara. **Único acento de ação** (CTAs); branco sobre ele tem contraste de 5,1:1 |
| `--sol` | `#F5C330` | sol do logotipo. Anel de foco e pequenos realces sobre fundos escuros |
| `--cal` | `#F2F5F1` | cal levemente esverdeada. Fundo claro principal (evita o creme quente genérico) |
| `--tinta` | `#14211C` | texto principal sobre claro |

A sequência do dia na galeria usa `--folha` → `--piscina` → `--sol` → laranja `#E8782A` → `--arara` → `#0B1A3A`.

### Tipografia

- **Gloock** (serifada de alto contraste com terminais arredondados) para títulos. Ela tem a curvatura do lettering
  manuscrito da marca sem imitá-lo.
- **Figtree** (sans humanista e arredondada) para texto, interface e dados.
- Escala modular de razão 1,25 a partir de 17 px no texto (18 px a partir de 1024 px), com títulos fluidos via
  `clamp()`. O hero vai de 44 a 120 px. Medida de linha de 60 a 72 caracteres. Entrelinha de 1,6 no texto e 1,02 a
  1,1 nos títulos.
- Sem versais em rótulos, sem uma palavra destacada isolada no título, sem setas em botões, sem separador de ponto
  médio.

### Forma e composição

- Grade de 12 colunas com margens de 6 vw. O texto é alinhado à esquerda; nada de blocos centralizados por padrão.
  O único texto centralizado é o CTA final.
- Raios hierárquicos: fotografias com 2 px (quase retas, editoriais), controles com 999 px (pílula, como a onda do
  logo), painéis com 20 px. Sombras só em elementos flutuantes (barra de reserva, botão de WhatsApp, diálogos).
- Profundidade por sobreposição: fotos de proporções diferentes se cruzam em camadas com velocidades distintas.

### Linguagem de movimento

- Curva padrão `cubic-bezier(.22,1,.36,1)` (desaceleração longa, como água assentando). Durações de 0,6 a 1,2 s.
- Uma única orquestração de entrada, no hero: o vídeo nasce de uma máscara que se abre e o título sobe linha por
  linha. Nas demais seções o movimento é ligado à rolagem (parallax, revelação por máscara, fixações), não a
  "fade-up em tudo".
- Cada seção tem um movimento próprio:

| Seção | Movimento | Finalidade |
|---|---|---|
| Hero | vídeo em parallax mais lento que o título, gotas 3D no cursor | profundidade e primeira impressão |
| O Hotel | duas fotos em velocidades diferentes, sobrepostas | composição editorial em camadas |
| Lazer | lâmina d'água fixada e interativa; contraste de temperatura "ambiente × 32 °C" | diferenciar piscina e ofurôs |
| Suítes | troca de suíte com transição de máscara; inclinação 3D leve no hover (CSS 3D) | comparar categorias |
| Day Use | ingresso que se "destaca" (perfuração), foto com zoom lento | produto independente |
| Gastronomia | revelação por máscara horizontal | acolhimento |
| Eventos | plantas desenhadas em escala real (traço SVG) | dados confirmados viram informação visual |
| Galeria | rolagem horizontal fixada com fundo mudando de cor ao longo do dia | o momento memorável |
| CTA final | foto do pôr do sol com zoom lento | encerramento |

- `prefers-reduced-motion`: sem parallax, sem fixações, sem WebGL animado (pôster estático) e galeria em rolagem
  nativa. Dispositivos modestos (≤ 4 núcleos ou ≤ 4 GB de memória), `saveData` ou conexão 2G/3G: sem vídeo (pôster) e
  sem WebGL. Sem WebGL disponível: fotos estáticas.

## 4. Arquitetura de navegação (página única com âncoras)

Header: logotipo + Hotel · Lazer · Suítes · Day Use · Gastronomia · Eventos · Galeria · Contato + botão "Reservar".
O header começa transparente sobre o vídeo e ganha fundo de vidro escuro após 80 px. Uma barra de progresso de rolagem
de 2 px em `--sol` acompanha a leitura. No celular, um menu em tela cheia animado, com os contatos.

```
[HERO]  vídeo aéreo real ─ gotas 3D ─ "Seu refúgio em meio à natureza." ─ barra de reserva (datas, hóspedes)
[DATAS] faixa: Pacote de Natal 23–27/12 / Réveillon 30/12–03/01 (some sozinha após a data)
[01 O HOTEL]      título grande à esquerda | duas fotos sobrepostas à direita | fatos: pet friendly, natureza
[02 LAZER]        lâmina d'água fixada (piscina) → "Temperatura ambiente" × "32 °C" (ofurôs) → faixa de lazer
[03 SUÍTES]       lista das 4 suítes (seletor) | carrossel da suíte + capacidade + comodidades + reservar
[04 DAY USE]      foto da piscina em tela cheia + ingresso com itens incluídos + comprar ingresso
[05 GASTRONOMIA]  restaurante + prato + bar molhado à noite, texto curto
[06 EVENTOS]      fundo mata: Salão + 3 salas com plantas em escala + formulário que monta a mensagem de WhatsApp
[07 GALERIA]      "Um dia no Água das Araras" (horizontal) → grade com filtros por categoria + lightbox
[08 AVALIAÇÕES]   onde ler avaliações reais (Google, Tripadvisor, Booking) + temas mais citados
[09 TURISMO]      seis atrativos divulgados pelo hotel, cada um com link de mapa
[10 CONTATO]      mapa + endereço + telefones + Como chegar (Google Maps e Waze)
[11 CTA FINAL]    pôr do sol refletido: Reservar hospedagem / Conhecer o Day Use / Falar com a equipe
[RODAPÉ]          logotipo, navegação, contatos, redes, políticas (modal + página oficial), CNPJ
[FIXO]            botão de WhatsApp (menu: Reservas e Eventos) e, no celular, barra inferior "Reservar"
```

## 5. Conversão e integrações (sem simulação)

- **Reserva**: formulário de datas e hóspedes (adultos, crianças e idade de cada criança, cupom) que monta exatamente a
  URL aceita pela Omnibees, com os mesmos parâmetros do site oficial:
  `q=5501&NRooms=1&ad&CheckIn=DDMMAAAA&CheckOut=DDMMAAAA&ch&ag=i1;i2&Code`. Abre em nova aba. Sem preço e sem
  disponibilidade simulados.
- **Day Use**: link para `https://vendas.aguadasararas.com.br/`. Grupos e excursões vão para o WhatsApp de reservas
  com mensagem pronta.
- **Eventos**: formulário (nome, tipo de evento, espaço, data estimada, nº de convidados, detalhes) que gera a mensagem
  e abre `wa.me/5518997765107`. O botão diz exatamente "Enviar pelo WhatsApp"; nada é "enviado" pelo site.
- **Contato**: `tel:`, `wa.me`, `mailto:` e Google Maps/Waze com as coordenadas oficiais.

## 6. Arquitetura técnica

- **Next.js 16 (App Router) + React 19 + TypeScript**, com `output: 'export'`: site 100% estático que hospeda em
  qualquer lugar (o site atual roda em PHP compartilhado).
- **Tailwind CSS v4**, com os tokens em `@theme` no `globals.css` (fonte única de cores, tipos, espaços e sombras).
- **GSAP 3 + ScrollTrigger** como único motor de animação. A rolagem é nativa, sem rolagem suave sequestrada.
- **Three.js puro** (sem R3F), carregado com `import()` só quando a seção entra na viewport e o dispositivo suporta.
  As duas cenas são pequenas e o controle fino do loop (pausar fora da tela, limitar DPR) pesa mais que o JSX do R3F.
- **Imagens**: os originais oficiais ficam em `assets/source/`. O script `scripts/optimize-media.mjs` (sharp) gera
  AVIF e WebP em 480/960/1600/2400 px (sem ampliar além do original) e um manifesto com largura, altura e cor
  dominante para o placeholder. O componente `<Picture>` serve `srcset`/`sizes`, `loading="lazy"` e
  `decoding="async"`. O vídeo é recomprimido com ffmpeg (H.264 720p e 480p, sem áudio, `faststart`).
- **Pastas**: `src/app`, `src/sections`, `src/components`, `src/hooks`, `src/animations`, `src/three`,
  `src/data`, `src/lib`, `assets/source`, `scripts`, `tests/unit`, `tests/e2e`.
- **Dados**: todo o conteúdo comercial mora em `src/data/*.ts`, tipado, com o campo `source` apontando a página
  oficial de origem. Os testes garantem que o que é "a confirmar" (capacidade de 700, notas de avaliações) não é
  renderizado.
- **SEO**: metadata API (title, description, canonical, Open Graph, Twitter), JSON-LD `Hotel` + `LocalBusiness` +
  `Organization` só com dados confirmados, `sitemap.ts`, `robots.ts`, hierarquia h1 → h2 → h3, alt descritivo em toda
  foto, `lang="pt-BR"`.
- **Acessibilidade**: navegação completa por teclado, foco visível em `--sol` sobre escuro e `--piscina` sobre claro,
  diálogos com foco preso e Esc, carrosséis com botões nomeados e `aria-live`, contraste AA.
- **Testes**: Vitest (montagem de URLs Omnibees/WhatsApp, validade dos pacotes, integridade dos dados e dos ativos)
  e Playwright 1.63 (navegação, links externos, formulários de reserva e eventos, carrosséis, lightbox, menu mobile,
  ausência de erros no console, reduced-motion, viewports 375/768/1440/1920/2560).

## 7. Decisões tomadas por mim (verifique)

1. Gloock + Figtree no lugar do Open Sans do site atual.
2. Página única com âncoras (as páginas internas continuam existindo no site oficial; Políticas e Pacotes apontam para
   elas).
3. Sem notas de avaliação e sem a capacidade de 700 pessoas até o hotel confirmar.
4. Sem fotos nos atrativos turísticos, porque não há fotos reais deles; seção tipográfica com links de mapa.
5. Three.js puro em vez de R3F; export estático em vez de servidor.
6. A galeria usa os horários gravados nas fotos oficiais como fio narrativo.
