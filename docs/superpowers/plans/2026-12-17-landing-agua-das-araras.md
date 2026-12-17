# Landing Hotel Água das Araras — Plano de implementação

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Landing page estática, completa e verificada, para o Hotel Água das Araras, com as 12 seções da spec, 3D,
parallax e todas as conversões ligadas aos canais oficiais.

**Architecture:** Next.js 16 App Router exportado como estático. O conteúdo tipado fica em `src/data`, as seções em
`src/sections` e os primitivos de UI em `src/components`. As animações usam GSAP/ScrollTrigger em hooks com limpeza, e
as cenas Three.js são carregadas sob demanda. A mídia é otimizada por script a partir dos originais oficiais.

**Tech Stack:** Next 16.5, React 19, TypeScript, Tailwind CSS 4, GSAP 3.15, three 0.187, sharp, ffmpeg, Vitest,
@playwright/test 1.63.0.

**Spec:** `docs/superpowers/specs/2026-12-17-landing-agua-das-araras-design.md` (fatos:
`docs/auditoria/2026-12-17-matriz-de-auditoria.md`).

## Global Constraints

- Nenhum dado fora da matriz de auditoria; o que é "a confirmar" (capacidade de 700, notas) não é renderizado.
- Piscina principal sempre "temperatura ambiente"; ofurôs "32 °C" — nunca chamar a piscina de aquecida.
- Omnibees: `https://book.omnibees.com/hotelresults?q=5501&NRooms=1&ad={n}&CheckIn={DDMMAAAA}&CheckOut={DDMMAAAA}` + `&ch={n}&ag={i1;i2}` se houver crianças + `&Code={cupom}` se houver.
- WhatsApp reservas `5518997012121`, eventos `5518997765107`; Day Use `https://vendas.aguadasararas.com.br/`.
- Tokens: mata `#0F2A22`, folha `#2E7A4E`, piscina `#0A5FA8`, onda `#7CC3E8`, arara `#C83D17`, sol `#F5C330`, cal `#F2F5F1`, tinta `#14211C`; fontes Gloock (títulos) e Figtree (texto).
- Copy em português do Brasil, frase em caixa normal; sem rótulos em versais, sem "→" em botões, sem "A · B" como meta.
- `prefers-reduced-motion`, sem WebGL e dispositivo modesto/`saveData` → versões estáticas.
- Sem botões sem função; nenhum envio simulado.

## Review Focus

1. Datas de reserva: check-out igual ou anterior ao check-in, ou data no passado → o botão não deve gerar URL inválida (corrigir para check-in + 1 noite).
2. Crianças com idade não escolhida → idade padrão explícita na URL (`ag`), nunca vazia.
3. Pacote com término já vencido → não aparece (a data de hoje vem do relógio do visitante, não do build).
4. Falha ao criar o contexto WebGL ou ao carregar o vídeo → a foto/pôster permanece, sem erro no console.
5. Teclado: Esc fecha o diálogo e o lightbox e devolve o foco ao gatilho; as setas navegam no lightbox e no carrossel.

---

### Task 1: Scaffold, tokens e mídia otimizada

**Files:**
- Create: `package.json`, `next.config.ts`, `tsconfig.json`, `postcss.config.mjs`, `src/app/globals.css`, `src/app/layout.tsx`, `src/app/page.tsx`, `.gitignore`, `scripts/optimize-media.mjs`, `assets/source/**`, `src/data/media-manifest.json` (gerado), `vitest.config.ts`, `playwright.config.ts`
- Test: `tests/unit/media.test.ts`

**Interfaces:**
- Produces: `npm run media` → `public/media/{slug}-{w}.{avif|webp}` + `src/data/media-manifest.json` = `Record<slug, { w: number; h: number; widths: number[]; color: string }>`; `public/media/hero-720.mp4`, `hero-480.mp4`, `hero-poster.webp`; `public/brand/logo-branca.webp`, `logo-preta.webp`, `favicon.png`.

- [ ] Step 1: `tests/unit/media.test.ts` — `every manifest entry has widths <= original width and files exist on disk`; `required slugs exist` (`pool-aerial`, `ofuro-gazebo`, `hammocks`, os 16 de suítes, os 4 de eventos e as 34 da galeria).
- [ ] Step 2: `npx vitest run tests/unit/media.test.ts` → FAIL (sem manifesto).
- [ ] Step 3: script sharp (larguras 480/960/1600/2400 limitadas ao original, AVIF q50, WebP q72, cor média) e ffmpeg para o vídeo; Tailwind v4 `@theme` com os tokens; fontes via `next/font/google`.
- [ ] Step 4: `npm run media && npx vitest run` → PASS; `npm run build` → export em `out/`.
- [ ] Step 5: commit.

### Task 2: Domínio — dados e montagem de URLs

**Files:**
- Create: `src/data/hotel.ts`, `suites.ts`, `leisure.ts`, `dayuse.ts`, `dining.ts`, `events.ts`, `gallery.ts`, `tourism.ts`, `packages.ts`, `reputation.ts`, `nav.ts`; `src/lib/booking.ts`, `src/lib/whatsapp.ts`, `src/lib/maps.ts`
- Test: `tests/unit/booking.test.ts`, `tests/unit/whatsapp.test.ts`, `tests/unit/data.test.ts`

**Interfaces:**
- Produces: `buildOmnibeesUrl(q: BookingQuery): string` with `BookingQuery = { checkIn: string /*YYYY-MM-DD*/; checkOut: string; adults: number; childrenAges: number[]; promoCode?: string }`; `normalizeStay(checkIn, checkOut, today: string): { checkIn: string; checkOut: string }`; `buildWhatsAppUrl(phone: string, message?: string): string`; `eventQuoteMessage(input: EventQuoteInput): string`; `activePackages(today: Date): Package[]`; `visibleRatings(): Rating[]`; constants `HOTEL`, `SUITES`, `EVENT_SPACES`, `DAY_USE`, `GALLERY`, `DAY_TIMELINE`, `TOURISM`, `NAV`.

- [ ] Step 1: testes:
  - `buildOmnibeesUrl({checkIn:'2027-01-10',checkOut:'2027-01-12',adults:2,childrenAges:[]})` → `https://book.omnibees.com/hotelresults?q=5501&NRooms=1&ad=2&CheckIn=10012027&CheckOut=12012027`
  - com `childrenAges:[5,0]` e `promoCode:'VERAO 10'` → termina em `&ch=2&ag=5;0&Code=VERAO%2010`
  - `normalizeStay('2026-12-20','2026-12-20','2026-12-17')` → checkOut `2026-12-21`; `normalizeStay('2026-12-01','2026-12-03','2026-12-17')` → `{checkIn:'2026-12-17',checkOut:'2026-12-18'}`
  - `buildWhatsAppUrl('5518997765107','Olá')` → `https://wa.me/5518997765107?text=Ol%C3%A1`
  - `activePackages(new Date('2027-01-04T12:00:00-03:00'))` → `[]`; em `2026-12-17` → Natal e Réveillon
  - dados: 4 suítes com capacidades 4/2/5/3; Copaíba 293 m², Araucária 210 m², Ipê 70 m²; nenhum texto contém "700" nem "aquecida"; `visibleRatings()` vazio enquanto `verifiedAt` é nulo; toda foto tem `alt` não vazio
- [ ] Step 2: `npx vitest run` → FAIL.
- [ ] Step 3: implementar (datas em `YYYY-MM-DD` tratadas como data local, sem fuso).
- [ ] Step 4: `npx vitest run` → PASS.
- [ ] Step 5: commit.

### Task 3: Primitivos de UI e casca da página

**Files:**
- Create: `src/components/Picture.tsx`, `Button.tsx`, `Dialog.tsx`, `Carousel.tsx`, `Lightbox.tsx`, `BookingForm.tsx`, `BookingDialog.tsx`, `Header.tsx`, `MobileMenu.tsx`, `ScrollProgress.tsx`, `WhatsAppFab.tsx`, `MobileBookBar.tsx`, `Logo.tsx`; `src/hooks/useReducedMotion.ts`, `useDeviceTier.ts`, `useGsap.ts`; `src/animations/gsap.ts`
- Test: `tests/e2e/shell.spec.ts`

**Interfaces:**
- Consumes: Task 2 (`buildOmnibeesUrl`, `normalizeStay`, `NAV`, `HOTEL`).
- Produces: `<Picture slug sizes alt className priority? />`; `<ButtonLink href variant="primary|ghost|light" external? />`; `<Dialog open onClose labelledBy>`; `<Carousel slides label />`; `<Lightbox items index onClose />`; `BookingContext` com `openBooking()`; `useDeviceTier(): 'full' | 'lite'`; `useGsap(cb, deps)`.

- [ ] Step 1: e2e — `header turns solid after scroll`; `mobile menu opens, traps focus, Esc closes`; `booking form opens Omnibees URL with chosen guests` (captura `popup` e confere `ad=`, `ch=`, `ag=`); `whatsapp fab offers reservas and eventos links`; `no console errors on load`.
- [ ] Step 2: `npx playwright test tests/e2e/shell.spec.ts` → FAIL.
- [ ] Step 3: implementar.
- [ ] Step 4: PASS.
- [ ] Step 5: commit.

### Task 4: Hero + faixa de pacotes + gotas 3D

**Files:**
- Create: `src/sections/Hero.tsx`, `src/sections/PackagesBand.tsx`, `src/three/heroDroplets.ts`, `src/three/support.ts`
- Test: `tests/e2e/hero.spec.ts`

**Interfaces:**
- Produces: `mountHeroDroplets(canvas: HTMLCanvasElement, video: HTMLVideoElement | HTMLImageElement): { dispose(): void; setPointer(x: number, y: number): void }`; `canUseWebGL(): boolean`.

- [ ] Step 1: e2e — `h1 is "Seu refúgio em meio à natureza."`; `video has poster and no autoplay under reduced motion`; `packages band hidden when clock is 2027-01-05` (`page.clock.setFixedTime`); `CTA Reservar hospedagem opens booking dialog`.
- [ ] Step 2: FAIL. Step 3: implementar (gotas: `MeshPhysicalMaterial` transmission 1, ior 1.33, thickness, roughness 0.05, envMap a partir da textura do vídeo; DPR ≤ 1.75; pausa fora da tela). Step 4: PASS + screenshot 1440 e 375 revisados. Step 5: commit.

### Task 5: O Hotel + Lazer (lâmina d'água)

**Files:**
- Create: `src/sections/About.tsx`, `src/sections/Leisure.tsx`, `src/three/poolRipples.ts`
- Test: `tests/e2e/leisure.spec.ts`

**Interfaces:**
- Produces: `mountPoolRipples(canvas: HTMLCanvasElement, image: HTMLImageElement): { dispose(): void; drop(x: number, y: number, strength?: number): void }`.

- [ ] Step 1: e2e — `pool copy says temperatura ambiente and ofurôs say 32 °C`; `ofurô card mentions agendamento na recepção`; `pool canvas or fallback image is visible`.
- [ ] Step 2–4: FAIL → implementar (onda em ping-pong de `WebGLRenderTarget` HalfFloat; normal → deslocamento UV + especular) → PASS + screenshot.
- [ ] Step 5: commit.

### Task 6: Suítes

**Files:** Create `src/sections/Suites.tsx`. Test `tests/e2e/suites.spec.ts`.

- [ ] Step 1: e2e — `tabs switch suite with arrow keys`; `carousel next/prev and dots change slide (aria-live announces "Foto 2 de 4")`; `Reservar suíte opens booking dialog with adults preset to min(capacidade,2)`.
- [ ] Step 2–4: FAIL → implementar → PASS. Step 5: commit.

### Task 7: Day Use + Gastronomia

**Files:** Create `src/sections/DayUse.tsx`, `src/sections/Dining.tsx`. Test `tests/e2e/dayuse.spec.ts`.

- [ ] Step 1: e2e — `Comprar ingresso links to https://vendas.aguadasararas.com.br/ in new tab`; `lists the 6 included groups`; `shows reserva antecipada obrigatória`; `groups CTA opens wa.me/5518997012121 with text`.
- [ ] Step 2–4: FAIL → implementar → PASS. Step 5: commit.

### Task 8: Eventos

**Files:** Create `src/sections/Events.tsx`, `src/components/FloorPlan.tsx`, `src/components/EventQuoteForm.tsx`. Test `tests/e2e/events.spec.ts`.

**Interfaces:** `<FloorPlan widthM depthM label />` desenha o retângulo em escala comum a todas as salas (px por metro fixo).

- [ ] Step 1: e2e — `four spaces with 293 m², 210 m², 70 m²`; `no "700" on page`; `quote form requires nome e tipo; submit opens wa.me/5518997765107 with message containing espaço e data`.
- [ ] Step 2–4: FAIL → implementar → PASS. Step 5: commit.

### Task 9: Galeria ("Um dia" + grade filtrável + lightbox)

**Files:** Create `src/sections/Gallery.tsx`, `src/sections/DayTimeline.tsx`. Test `tests/e2e/gallery.spec.ts`.

- [ ] Step 1: e2e — `filter Eventos shows only eventos items`; `clicking photo opens lightbox; ArrowRight advances; Esc closes and restores focus`; `zoom toggles on click`; `reduced motion renders timeline as native horizontal scroll`.
- [ ] Step 2–4: FAIL → implementar (pin + `x` tween; cor de fundo interpolada por `DAY_TIMELINE[i].tone`) → PASS + screenshot. Step 5: commit.

### Task 10: Avaliações, Turismo, Contato, CTA final, Rodapé, Políticas

**Files:** Create `src/sections/Reputation.tsx`, `Tourism.tsx`, `Location.tsx`, `FinalCta.tsx`, `Footer.tsx`, `src/components/PoliciesDialog.tsx`. Test `tests/e2e/closing.spec.ts`.

- [ ] Step 1: e2e — `reputation links to Google, Tripadvisor and Booking and shows no numeric rating`; `each tourism item has a Google Maps link`; `map iframe lazy`; `Como chegar links include -22.4190133,-50.6058379`; `footer shows CNPJ 65.297.860/0001-84`; `policies dialog shows check-in 14h and check-out 12h and links to official page`.
- [ ] Step 2–4: FAIL → implementar → PASS. Step 5: commit.

### Task 11: SEO e metadados

**Files:** Modify `src/app/layout.tsx`; Create `src/app/sitemap.ts`, `src/app/robots.ts`, `src/components/JsonLd.tsx`, `public/og.jpg` (gerado a partir de `hero_01`). Test `tests/unit/seo.test.ts`.

- [ ] Step 1: unit — `jsonLd has Hotel with address, geo, telephone, checkinTime 14:00, petsAllowed true and no aggregateRating`; e2e de build: `out/sitemap.xml` e `out/robots.txt` existem.
- [ ] Step 2–4: FAIL → implementar → PASS. Step 5: commit.

### Task 12: Responsividade, desempenho e validação final

- [ ] Step 1: `tests/e2e/responsive.spec.ts` — sem rolagem horizontal do documento em 375/768/1024/1440/1920/2560; todos os `a[target=_blank]` com `rel` contendo `noopener`; todo `img` com `alt`; links internos `#ancora` existem; nenhum erro de console.
- [ ] Step 2: screenshots de revisão (desktop 1440 e mobile 375) seção por seção; corrigir o que destoar da spec.
- [ ] Step 3: Lighthouse móvel (Chromium em `/opt/pw-browsers`) contra `out/` servido localmente; meta: Performance ≥ 85, Acessibilidade ≥ 95, SEO 100.
- [ ] Step 4: `npm run lint && npx tsc --noEmit && npx vitest run && npx playwright test` → tudo verde.
- [ ] Step 5: commit + push para `claude/practical-faraday-n9r113`.
