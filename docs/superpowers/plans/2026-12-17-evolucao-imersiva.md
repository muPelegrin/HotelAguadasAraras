# Evolução imersiva — Plano de implementação

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Dar personalidade à rolagem (uma técnica por seção) e introduzir a arara 3D da marca, que espia pela borda direita, reage ao cursor e quebra a moldura, sem alterar conteúdo, paleta nem a água 3D.

**Architecture:** Estende a base GSAP/ScrollTrigger existente (`useGsap`, `gsap.context`, `gsap.matchMedia`) com módulos em `src/motion/` (funções puras testáveis + aplicadores GSAP) e um subsistema `src/mascot/` (estado puro, rastreio de cursor, estações por seção e um renderizador three com um único canvas fixo). O modelo vem da Meshy (CLI 0.4.0), é otimizado localmente para GLB com meshopt e ganha uma imagem estática de fallback renderizada a partir dele.

**Tech Stack:** Next 16.5 (export estático), React 19.3, TypeScript 5.9, Tailwind 4, GSAP 3.15 + ScrollTrigger, three 0.187 (GLTFLoader + MeshoptDecoder de `three/examples/jsm`), Vitest 5, Playwright 1.63, Meshy CLI 0.4.0 via `npm exec`, `@gltf-transform/cli` via `npx` (ferramenta de build, não dependência).

**Spec:** `docs/superpowers/specs/2026-12-17-evolucao-imersiva-design.md`

## Global Constraints

- Branch `claude/evolucao-imersiva`; produção (`main`) só muda com aprovação do cliente.
- Sem novas dependências de runtime. Ferramentas de build via `npx`/`npm exec` apenas.
- Paleta, tokens, textos, dados, fotos e funções comerciais inalterados.
- Água 3D (`src/three/heroDroplets.ts`, `src/three/poolRipples.ts`) inalterada no visual.
- Somente `transform`, `opacity`, `clip-path` e `filter` em animações de rolagem; nenhum `setState` React por quadro de rolagem.
- `prefers-reduced-motion`: `useGsap` já não monta animações; a arara fica estática (sem movimento contínuo).
- Modo leve ou sem WebGL com GPU: arara como imagem estática `public/mascot/arara.webp`.
- Celular (< 768 px): sem seções fixadas novas, arara ~30 vw só nas estações `hero` e `final`, sem cursor.
- Meshy: `meshy-7.5`, textura 4K PBR, remesh para ≤ 30 000 triângulos; teto de 100 créditos; pausa para aprovação do conceito 2D antes do 3D.
- GLB final ≤ 2 MB; canvas da arara com `pixelRatio` ≤ 1,5 (desktop) e ≤ 1,25 (celular).
- Lighthouse móvel: Desempenho ≥ 85; Acessibilidade, Boas práticas e SEO = 100.

## Review Focus

1. Arara sobre um CTA (Reservar do cabeçalho, botões do topo, WhatsApp, barra de reserva do celular): a caixa visível da arara nunca deve cruzar essas caixas em nenhuma estação, em 1440, 768 e 375 px.
2. Rolagem horizontal acidental causada pelo canvas fixo ou por transformações fora da tela: `scrollWidth` deve continuar igual a `innerWidth` de 375 a 2560 px.
3. Chegada por âncora (`/#day-use`, `/#galeria`) com as novas seções fixadas: o destino deve continuar no topo da janela (o `ScrollManager` existente realinha).
4. Redimensionar a janela no meio da página (desktop → tablet): as timelines de `matchMedia` devem ser revertidas e refeitas sem deixar elementos presos em estado intermediário (conteúdo visível ao final).
5. Aba em segundo plano / arara fora de cena: o loop de renderização da arara deve parar (sem quadros enquanto `document.hidden` ou estado `hidden`).

---

### Task 1: Fundação de movimento (configuração, camadas e transições puras)

**Files:**
- Create: `src/motion/motion-config.ts`, `src/motion/parallax-controller.ts`, `src/motion/section-transitions.ts`
- Test: `tests/unit/motion-config.test.ts`

**Interfaces:**
- Produces:
  - `DEPTH: { far: 0.3; back: 0.6; mid: 1; front: 1.35; near: 1.7 }`, `AMPLITUDE = 18` (percentual de deslocamento por unidade de profundidade), `MQ = { mobile: '(max-width: 767px)', tablet: '(min-width: 768px)', desktop: '(min-width: 1024px)' }`
  - `depthTravel(depth: number, amplitude?: number): { from: number; to: number }` — yPercent inicial/final; `depth = 1` → `{from: 0, to: 0}`; maior que 1 sobe mais rápido (from positivo, to negativo).
  - `clipFor(shape: 'up' | 'down' | 'left' | 'right' | 'window' | 'circle', progress: number, origin?: { x: number; y: number }): string` — `progress` 0..1 → valor CSS de `clip-path`; 1 sempre totalmente aberto (`inset(0% 0% 0% 0%)` ou `circle(150% at …)`); `'window'` vai de `inset(0% 0% 0% 0% round 0px)` (0) a `inset(4% 3% 9% 3% round 28px)` (1).
  - `layerParallax(tools: Tools, root: HTMLElement): void` — anima todo `[data-depth]` dentro de `root` com `depthTravel(Number(el.dataset.depth))`, scrub, só `y`/`yPercent`.
  - `revealClip(tools: Tools, el: HTMLElement, shape: ClipShape, opts?: { scrub?: boolean; origin?: {x:number;y:number}; start?: string; end?: string }): void`
  - `perspectiveIn(tools: Tools, el: HTMLElement, axis: 'x' | 'y', from: number, opts?: { scrub?: boolean; start?: string; end?: string }): void` — `rotateX`/`rotateY` de `from` graus a 0, com `transformPerspective: 1200`.

- [ ] **Step 1: Write the failing test** (`tests/unit/motion-config.test.ts`)

```ts
import { depthTravel, clipFor } from '@/motion/motion-config';
it('keeps the reading plane still and moves near layers faster', () => {
  expect(depthTravel(1)).toEqual({ from: 0, to: 0 });
  expect(depthTravel(1.5, 20)).toEqual({ from: 5, to: -5 });
  expect(depthTravel(0.5, 20)).toEqual({ from: -5, to: 5 });
});
it('opens every clip shape completely at progress 1', () => {
  for (const s of ['up', 'down', 'left', 'right'] as const) expect(clipFor(s, 1)).toBe('inset(0% 0% 0% 0%)');
  expect(clipFor('up', 0)).toBe('inset(100% 0% 0% 0%)');
  expect(clipFor('left', 0.25)).toBe('inset(0% 0% 0% 75%)');
  expect(clipFor('circle', 0, { x: 30, y: 60 })).toBe('circle(0% at 30% 60%)');
  expect(clipFor('window', 1)).toBe('inset(4% 3% 9% 3% round 28px)');
});
```

(`clipFor` mora em `motion-config.ts` junto com `depthTravel`, por serem puros; os aplicadores GSAP ficam nos outros dois arquivos.)

- [ ] **Step 2: Run** `npx vitest run tests/unit/motion-config.test.ts` → FAIL (módulo inexistente).
- [ ] **Step 3: Implement** `motion-config.ts` (puros), `parallax-controller.ts` (`layerParallax`) e `section-transitions.ts` (`revealClip`, `perspectiveIn`). `revealClip` anima um objeto `{p}` de 0 a 1 e escreve `el.style.clipPath = clipFor(...)` em `onUpdate`; o estado inicial escondido continua vindo do CSS para evitar "piscar".
- [ ] **Step 4: Run** `npx vitest run` → todos verdes; `npx tsc --noEmit` limpo.
- [ ] **Step 5: Commit** `feat(motion): fundação de camadas e transições por rolagem`

### Task 2: Topo — título palavra a palavra, camadas e "janela" na primeira rolagem

**Files:**
- Modify: `src/sections/Hero.tsx`, `src/app/globals.css`
- Test: `tests/e2e/hero.spec.ts`

**Interfaces:**
- Consumes: `clipFor('window', p)`, `layerParallax`, `MQ`.
- Produces: atributos `data-depth` nos elementos do topo; `#inicio .hero-media` recebe `clip-path` animado; palavras do título em `span.hero-word` (texto do `h1` inalterado para leitores de tela).

- [ ] **Step 1: Failing tests**

```ts
test('the first scroll folds the hero media into a rounded window', async ({ page }) => {
  await page.goto('/');
  await page.waitForTimeout(1500);
  await page.mouse.wheel(0, 500);
  await expect.poll(() => page.locator('#inicio .hero-media').evaluate((el) => getComputedStyle(el).clipPath)).toContain('round');
});
test('the headline enters word by word but keeps its accessible text', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('h1 .hero-word')).toHaveCount(6);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Seu refúgio em meio à natureza.');
});
```

- [ ] **Step 2: Run** `npx playwright test tests/e2e/hero.spec.ts --project=desktop --trace off` → FAIL.
- [ ] **Step 3: Implement.** Entrada por CSS (`@keyframes hero-word`: `translateY(60%)` + `blur(8px)` + opacidade → nítido, atraso por `--w`), sem JS no caminho do LCP. GSAP (desktop e tablet): `.hero-media` com `clip-path` `window` + `scale 1 → 0.96` ao longo de `top top → 60% top`; conteúdo `data-depth="1.35"`, coordenadas `data-depth="1.7"`; o `setScroll` das gotas continua recebendo o progresso (profundidade própria). Celular: só o recolhimento, sem escala. Movimento reduzido: CSS final direto.
- [ ] **Step 4: Run** o arquivo de testes do topo inteiro → verde (inclui os testes já existentes de LCP e vídeo).
- [ ] **Step 5: Commit** `feat(hero): título palavra a palavra, camadas e janela na primeira rolagem`

### Task 3: Apresentação, Day Use e Gastronomia — três revelações diferentes

**Files:**
- Modify: `src/sections/About.tsx`, `src/sections/DayUse.tsx`, `src/sections/Dining.tsx`, `src/app/globals.css`
- Test: `tests/e2e/sections-motion.spec.ts` (novo)

**Interfaces:**
- Consumes: `revealClip`, `layerParallax`, `perspectiveIn`, `clipFor`.

- [ ] **Step 1: Failing test** — depois de rolar cada seção até o fim, suas fotos estão totalmente abertas (estado final legível):

```ts
for (const id of ['hotel', 'day-use', 'gastronomia']) {
  test(`${id}: photos end fully revealed`, async ({ page }) => {
    await page.goto('/');
    await page.locator(`#${id}`).evaluate((el) => el.scrollIntoView({ block: 'end' }));
    await page.waitForTimeout(1600);
    const clips = await page.locator(`#${id} [data-motion]`).evaluateAll((els) => els.map((e) => getComputedStyle(e).clipPath));
    expect(clips.length).toBeGreaterThan(0);
    for (const c of clips) expect(c === 'none' || /inset\(0(px|%)? 0(px|%)? 0(px|%)? 0(px|%)?\)|circle\(1[0-9]{2}%/.test(c)).toBe(true);
  });
}
```

- [ ] **Step 2: Run** → FAIL (`data-motion` inexistente).
- [ ] **Step 3: Implement.**
  - Apresentação: foto principal `revealClip('up', scrub)`, foto de detalhe `revealClip('left')` + `rotate -4 → 0`; três planos `data-depth` (principal 0.6, detalhe 1.5).
  - Day Use: fundo revelado com `revealClip('circle', scrub, origin)` a partir do centro do ingresso (origem calculada no `refresh`); ingresso `data-depth="1.35"`; itens da lista entram em sequência.
  - Gastronomia: o prato começa como janela (`inset(18% 26% 18% 26% round 24px)`) e cresce até cheio, com a imagem interna `scale 1.3 → 1` ("aproximação"); foto noturna entra em diagonal (`x -8%`, `y 18%`, `rotate -3° → 0`).
  - Todos os elementos animados ganham `data-motion` (alvo dos testes) e o estado inicial escondido via CSS `.js [data-motion]`.
- [ ] **Step 4: Run** testes novos e o restante do e2e → verdes.
- [ ] **Step 5: Commit** `feat(motion): revelações distintas em Apresentação, Day Use e Gastronomia`

### Task 4: Lazer e Suítes — profundidade fixada e virada 3D

**Files:**
- Modify: `src/sections/Leisure.tsx`, `src/sections/Suites.tsx`, `src/app/globals.css`
- Test: `tests/e2e/leisure.spec.ts`, `tests/e2e/suites.spec.ts`

**Interfaces:**
- Consumes: `perspectiveIn`, `MQ`.
- Produces: no palco da piscina, `[data-testid="pool-ofuro-card"]` (foto `ofuro-3`, alt de `OFUROS`); `[data-station="lazer"]` na moldura da foto (âncora da arara, Task 9).

- [ ] **Step 1: Failing tests** — (a) desktop: ao fim do trecho fixado, o cartão do ofurô está visível com `rotateX` 0 e mostra "32 °C"; (b) celular: o cartão aparece sem fixação; (c) suítes: ao trocar de aba, o painel recebe `data-flip` e termina com transformação neutra (`matrix(1, 0, 0, 1, 0, 0)` ou `none`).
- [ ] **Step 2: Run** → FAIL.
- [ ] **Step 3: Implement.** Lazer: pin de `+=55%` para `+=100%`; fase 1 (0–0,5) foto `scale 1.25 → 1` ("a câmera sobe") e painel; fase 2 (0,5–1) cartão do ofurô entra por baixo em perspectiva (`rotateX 38° → 0`, `yPercent 40 → 0`) sobre a borda inferior direita da foto. A água 3D (`poolRipples`) segue no mesmo lugar. Suítes: troca de aba com `@keyframes suite-flip` (`rotateY(10deg)` + `clip-path inset(0 0 0 30%)` → neutro, 0,9 s), painel entra com `perspectiveIn('y', -8)` uma vez.
- [ ] **Step 4: Run** `leisure.spec.ts` e `suites.spec.ts` (desktop e celular) → verdes, incluindo os testes de WebGL forçado já existentes.
- [ ] **Step 5: Commit** `feat(motion): profundidade no Lazer e virada 3D nas Suítes`

### Task 5: Eventos — cartões em leque e plantas no chão

**Files:**
- Modify: `src/sections/Events.tsx`, `src/components/FloorPlan.tsx`
- Test: `tests/e2e/events.spec.ts`

- [ ] **Step 1: Failing test** — após rolar até o fim das salas, cada cartão está na posição natural (transformação neutra) e o SVG das plantas tem `rotateX` 0 (legível); antes de entrar, `data-motion="fan"` presente nos cartões.
- [ ] **Step 2: Run** → FAIL.
- [ ] **Step 3: Implement.** Cartões começam empilhados no centro do grid (`x` em direção ao do meio, `rotate ±6°`, `scale 0.92`) e se abrem em leque com scrub; plantas começam "deitadas" (`rotateX 58°`, `transformPerspective 1100`, origem inferior) e se erguem até 0 enquanto o traço é desenhado (efeito existente mantido). Celular: só o traço e a entrada simples.
- [ ] **Step 4: Run** `events.spec.ts` → verde.
- [ ] **Step 5: Commit** `feat(motion): apresentação espacial das salas de eventos`

### Task 6: Galeria — linha do tempo com profundidade e grade em três velocidades

**Files:**
- Create: `src/motion/gallery-scroll.ts`
- Modify: `src/sections/DayTimeline.tsx`, `src/sections/Gallery.tsx`
- Test: `tests/unit/motion-config.test.ts` (acrescenta), `tests/e2e/gallery.spec.ts`

**Interfaces:**
- Produces:
  - `proximity(center: number, itemCenter: number, span: number): number` — 1 no centro, 0 a partir de `span` de distância (linear, limitado).
  - `timelineDepth(tools: Tools, tween: gsap.core.Tween, items: HTMLElement[]): void` — usa `containerAnimation` para, por item: escala `0.86 + 0.14 * proximity`, foto interna `xPercent` contrário (−8 → 8), horário em camada mais rápida (`x` 1,3×).
  - `[data-station="dia"]` em uma foto escolhida da trilha (âncora da arara, Task 9).

- [ ] **Step 1: Failing tests** — unit: `proximity(500, 500, 400) === 1`, `proximity(500, 900, 400) === 0`, `proximity(500, 700, 400) === 0.5`. E2E desktop: durante a trilha, a foto mais próxima do centro tem escala maior que a primeira foto da trilha; horários e fotos continuam os mesmos dez (texto e `alt` inalterados).
- [ ] **Step 2: Run** → FAIL.
- [ ] **Step 3: Implement.** Proporções variadas por índice (`4/5`, `4/3`, `1/1`, `3/4`); `timelineDepth` ligado ao tween existente; grade "Todas as fotos" com colunas em três velocidades (`data-depth` por coluna via CSS `nth-child`, desktop apenas; em `columns-*` o parallax é aplicado aos itens conforme a coluna calculada pelo `offsetLeft`).
- [ ] **Step 4: Run** `gallery.spec.ts` (desktop e celular) → verde, incluindo filtros, visualizador e cor do dia.
- [ ] **Step 5: Commit** `feat(motion): linha do tempo com profundidade e grade em três velocidades`

### Task 7: Convite final — profundidade e luzes flutuantes

**Files:**
- Modify: `src/sections/FinalCta.tsx`, `src/app/globals.css`
- Test: `tests/e2e/closing.spec.ts`

- [ ] **Step 1: Failing test** — a seção final tem `[data-station="final"]` e um grupo `aria-hidden` de luzes (`.final-lights > span`, 14 itens); com movimento reduzido, as luzes não têm animação (`animation-name: none`).
- [ ] **Step 2: Run** → FAIL.
- [ ] **Step 3: Implement.** Foto em escala (existente) + título `data-depth="1.35"`; 14 pontos de luz em CSS (`radial-gradient` amarelo `sol` com blur, deriva lenta de 9–16 s com atrasos determinísticos pelo índice), `@media (prefers-reduced-motion: reduce)` desliga.
- [ ] **Step 4: Run** `closing.spec.ts` → verde.
- [ ] **Step 5: Commit** `feat(motion): convite final com profundidade e luzes`

### Task 8: Arara — pipeline Meshy, GLB otimizado e fallback estático

**Files:**
- Create: `assets/mascot/` (referência limpa, conceito, preview, task trail em `meshy_output/`), `public/mascot/arara.glb`, `public/mascot/arara.webp`, `scripts/render-mascot-fallback.mjs`, `docs/evolucao/arara-3d.md`
- Test: `tests/unit/media.test.ts` (acrescenta)

- [ ] **Step 1: Conceito 2D** — `meshy image-to-image create --ai-model nano-banana-pro --reference-image-urls assets/mascot/referencia-arara-limpa.png --prompt <prompt do briefing + "facing left, head-and-shoulders bust, neutral light grey background">`; baixar a imagem; **parar e mostrar ao cliente** (aprovação do conceito).
- [ ] **Step 2: 3D** — com o conceito aprovado: `meshy image-to-3d create --input-task-id <IMAGE_TASK> --model-type standard --should-texture true --enable-pbr true --texture-resolution 4k --target-formats glb` (o CLI usa o modelo atual); `wait`; baixar a miniatura e inspecionar. Se inadequado, parar e propor nova tentativa com custo.
- [ ] **Step 3: Remesh** — `meshy remesh create --input-task-id <I23D> --topology triangle --target-polycount 30000 --target-formats glb`; baixar GLB.
- [ ] **Step 4: Otimizar** — `npx @gltf-transform/cli optimize in.glb public/mascot/arara.glb --compress meshopt --texture-compress webp --texture-size 2048` (ajustar para ≤ 2 MB).
- [ ] **Step 5: Failing test** — `public/mascot/arara.glb` existe, < 2 MB, cabeçalho `glTF`; `public/mascot/arara.webp` existe com fundo transparente (canal alfa) e largura ≥ 900 px.
- [ ] **Step 6: Fallback** — `scripts/render-mascot-fallback.mjs` (Playwright + página temporária com three) renderiza o GLB com fundo transparente na pose de "espiar" e grava `public/mascot/arara.webp`.
- [ ] **Step 7: Run** `npx vitest run` → verde. Registrar IDs, créditos consumidos e prévias em `docs/evolucao/arara-3d.md`.
- [ ] **Step 8: Commit** `feat(mascot): arara 3D gerada na Meshy, GLB otimizado e fallback`

### Task 9: Arara — estado, cursor e estações (lógica pura)

**Files:**
- Create: `src/mascot/mascot-states.ts`, `src/mascot/mascot-cursor-tracking.ts`, `src/mascot/mascot-scroll-states.ts`, `src/mascot/mascot-controller.ts`
- Test: `tests/unit/mascot.test.ts`

**Interfaces:**
- Produces:
  - `type MascotState = 'hidden' | 'peek' | 'reveal' | 'reaction' | 'retreat'`
  - `type Pose = { visible: number; y: number; scale: number; yaw: number; pitch: number; tilt: number }` — `visible` é a fração da largura da arara dentro da tela (0..0,55); `y` em fração da altura da janela; ângulos em radianos.
  - `poseFor(state: MascotState, station: Station, viewport: { w: number; h: number }): Pose` — `hidden`/`retreat` → `visible 0`; `peek` → `0.32`; `reveal`/`reaction` → `station.visible` (≤ 0,55).
  - `lookAngles(cursor: {x:number;y:number}, eye: {x:number;y:number}, limits = { yaw: 0.24, pitch: 0.14 }): { yaw: number; pitch: number }` — limitado e suave (atan2 normalizado pela distância).
  - `damp(current: number, target: number, lambda: number, dt: number): number` — interpolação exponencial independente de quadro.
  - `type Station = { id: 'hero' | 'lazer' | 'dia' | 'final'; anchor: string; y: number; visible: number; scale: number; mobile: boolean; behind?: string }` e `STATIONS: Station[]`.
  - `class MascotController { state: MascotState; pose: Pose; target: Pose; setStation(id: Station['id'] | null): void; setState(s: MascotState): void; look(cursor: {x:number;y:number} | null): void; tick(dt: number): void; blinkAt(t: number): number /* 0..1 */ }`

- [ ] **Step 1: Failing tests**

```ts
it('never shows more than 55% of the bird', () => { for (const s of STATIONS) expect(poseFor('reaction', s, { w: 1440, h: 900 }).visible).toBeLessThanOrEqual(0.55); });
it('hides completely when hidden or retreating', () => { expect(poseFor('hidden', STATIONS[0], vp).visible).toBe(0); expect(poseFor('retreat', STATIONS[0], vp).visible).toBe(0); });
it('limits the gaze', () => { const a = lookAngles({ x: -5000, y: 5000 }, { x: 1300, y: 300 }); expect(Math.abs(a.yaw)).toBeLessThanOrEqual(0.24); expect(Math.abs(a.pitch)).toBeLessThanOrEqual(0.14); });
it('damps without overshoot', () => { expect(damp(0, 1, 8, 1 / 60)).toBeGreaterThan(0); expect(damp(0, 1, 8, 10)).toBeCloseTo(1, 3); });
it('only hero and final appear on phones', () => { expect(STATIONS.filter((s) => s.mobile).map((s) => s.id)).toEqual(['hero', 'final']); });
```

- [ ] **Step 2: Run** `npx vitest run tests/unit/mascot.test.ts` → FAIL.
- [ ] **Step 3: Implement** os quatro módulos. Estações iniciais: `hero` (y 0,30, visible 0,45, âncora `#inicio`), `lazer` (y 0,42, visible 0,5, âncora `[data-station="lazer"]`), `dia` (y 0,5, visible 0,42, `behind: '[data-station="dia"]'`), `final` (y 0,36, visible 0,5, âncora `[data-station="final"]`). Piscada com intervalo pseudoaleatório determinístico por semente (2,5–6 s).
- [ ] **Step 4: Run** → verde.
- [ ] **Step 5: Commit** `feat(mascot): estados, olhar e estações`

### Task 10: Arara — renderizador, componente e quebra de moldura

**Files:**
- Create: `src/mascot/mascot-renderer.ts`, `src/mascot/Mascot.tsx`
- Modify: `src/app/page.tsx`, `src/app/globals.css`
- Test: `tests/e2e/mascot.spec.ts` (novo)

**Interfaces:**
- Consumes: `MascotController`, `STATIONS`, `canUseWebGL`, `useMotionPrefs`, `getGsap`.
- Produces: `#mascot` (contêiner fixo, `aria-hidden`, `pointer-events: none`, `data-mascot-state`, `data-mascot-station`), um único `canvas` ou `img` de fallback.
- `mountMascot(canvas: HTMLCanvasElement, controller: MascotController, opts: { url: string; compact: boolean; onFail(): void }): { dispose(): void }`

- [ ] **Step 1: Failing tests** (`?3d=force` no desktop)

```ts
test('peeks in from the right edge in the hero and retreats on the first scroll', …) // data-mascot-state: hidden → peek/reveal; após rolar 600 px → retreat
test('never covers a call to action', …) // em cada estação: caixa visível de #mascot ∩ (Reservar, botões do topo, WhatsApp, barra do celular, h1) = vazia
test('hides behind a timeline photo', …) // estação "dia": clip-path de #mascot contém 'evenodd'
test('uses one canvas and stops when hidden', …) // count(canvas em #mascot) === 1; com estado hidden, contador de quadros (data-frames) não aumenta em 500 ms
test('falls back to the still image without WebGL and stays still with reduced motion', …) // ?3d=off → img[src*="arara.webp"]; reduced motion → sem canvas, sem animação
test('appears only in hero and final on phones', …) // projeto mobile
```

- [ ] **Step 2: Run** → FAIL.
- [ ] **Step 3: Implement.**
  - Renderer: `GLTFLoader` + `MeshoptDecoder`, câmera ortográfica/perspectiva estreita, luz de recorte quente + preenchimento frio (ecoando o céu e a água), `NoToneMapping` como a água, canvas do tamanho da arara (não da janela). "Ossos macios": `onBeforeCompile` injeta rotação de pescoço/cabeça por vértice com peso `smoothstep` ao longo do eixo do pescoço (pivô e eixo medidos no modelo). Pálpebras: duas calotas com a cor do rosto, escaladas pela curva de piscada. Loop só com estado ≠ `hidden` e aba visível; `data-frames` incrementa por quadro (teste).
  - Componente: contêiner `position: fixed; inset: 0; overflow: clip; z-index: 30` (abaixo do cabeçalho z-50, WhatsApp z-45 e barra z-40). Transformações de entrada e saída via `transform` no contêiner da arara, escritas pelo controlador (sem estado React). Estações por `ScrollTrigger` (`onEnter`, `onLeave`, `onEnterBack`, `onLeaveBack`). Estação `dia`: `clip-path: polygon(evenodd, …)` recalculado por quadro para recortar a foto-âncora (a arara fica atrás dela). Estação `lazer`: sobreposta à borda da moldura (quebra de moldura).
  - Carregamento sob demanda após o `load` + ocioso; GLB só baixa quando a primeira estação vai aparecer.
  - Fallback: `img` `arara.webp` com as mesmas transformações de entrada e saída (sem cursor e sem piscar); movimento reduzido: aparece já posicionada no topo e no final, sem transição contínua.
- [ ] **Step 4: Run** `mascot.spec.ts` (desktop e celular) e a suíte completa → verde.
- [ ] **Step 5: Commit** `feat(mascot): arara espia pela borda, reage ao cursor e quebra a moldura`

### Task 11: Responsividade, desempenho e validação visual

**Files:**
- Modify: conforme achados
- Create: `docs/evolucao/relatorio.md`, `docs/evolucao/antes-depois-1440.jpg`, `docs/evolucao/antes-depois-375.jpg`
- Test: `tests/e2e/responsive.spec.ts`

- [ ] **Step 1:** Rodar `responsive.spec.ts` (375–2560 px, sem rolagem horizontal, sem erros no console) + `mascot.spec.ts` em tablet 768 × 1024 (novo projeto Playwright `tablet` limitado a `mascot` e `responsive`). Acrescentar a `responsive.spec.ts`: `resizing mid-page from 1440 to 800 leaves every section readable` (rola até `#lazer`, redimensiona, rola até o fim; todo `[data-motion]` termina com `clip-path` aberto e opacidade 1) e confirmar que o teste de chegada por âncora (`/#day-use`) segue verde.
- [ ] **Step 2:** Lighthouse móvel 3× → Desempenho ≥ 85, demais 100; CLS 0.
- [ ] **Step 3:** Capturas antes/depois (mesmo roteiro da auditoria, `capture.cjs`) e folhas comparativas.
- [ ] **Step 4:** Relatório final (melhorias, skills usadas, modelo, arquivos, animações, testes, limitações).
- [ ] **Step 5: Commit + push** do branch; verificar a prévia da Vercel do branch.
