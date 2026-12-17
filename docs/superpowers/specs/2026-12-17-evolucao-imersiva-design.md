# Evolução imersiva — rolagem com personalidade e arara 3D

Data: 17/12/2026 · Branch: `claude/evolucao-imersiva` · Aprovado pelo cliente em 17/12/2026 (com teto de 100 créditos Meshy).

## Intenção

O site já está publicado e aprovado em identidade, paleta, fotos e na água 3D. O cliente quer que o visitante **sinta vontade de continuar rolando**: cada seção revela uma forma diferente de movimento, e a arara do logotipo vira uma personagem 3D que espia pela borda direita, observa, reage ao cursor, se esconde e volta. A régua é "estúdio de experiências digitais", não "template de hotel com animações a mais".

## Metas

1. Rolagem como protagonista: parallax em várias camadas, seções fixadas onde agregam, rolagem horizontal real, revelações por máscara e perspectiva — **uma técnica diferente por seção**.
2. Arara 3D gerada na Meshy a partir do logotipo, com estados de entrada e saída (Peek-a-boo) e quebra de moldura (Breaking the Frame).
3. Microinterações discretas e coerentes com a "curva da água" já usada (`expo.out`).
4. Desempenho e responsividade preservados: sem travar, sem rolagem horizontal acidental, sem CLS.

## Não-metas

- Reconstruir o site, trocar o stack (Next 16 estático + GSAP/ScrollTrigger + three) ou mudar textos, dados e fotos.
- Novas cenas 3D além da arara.
- Rolagem suave artificial (Lenis e similares): a rolagem continua nativa.

## Antimetas (falha mesmo que "funcione")

- Arara cobrindo texto, botões de reserva, o WhatsApp ou a barra de reserva do celular.
- Arara de corpo inteiro flutuando no meio da página, aparência de brinquedo, cartoon ou emoji.
- A mesma animação repetida em todas as seções.
- Rolagem sequestrada, seções fixadas em excesso, ou travamentos em aparelhos comuns.
- Água 3D alterada no visual.

## Restrições

- Paleta e tokens atuais (`src/app/globals.css`), fotos oficiais e conteúdo confirmado.
- `prefers-reduced-motion`: nada de movimento contínuo; transições essenciais apenas.
- Modo leve (`isLiteEnvironment`: economia de dados, 2G/3G, aparelho modesto) e sem WebGL com GPU: arara como imagem estática.
- Meshy: CLI 0.4.0 (não há MCP conectado), API exige plano Pro, modelo `meshy-7.5` (o `meshy-7` deixa de gerar 3D em 31/12/2026). Teto aprovado: **100 créditos**, com pausa para o cliente aprovar o conceito 2D antes do 3D.
- O logotipo (750 × 276 px, sem vetor) mostra a arara **olhando para a direita**; a referência é espelhada para olhar para o conteúdo.

## Abordagens consideradas

| Abordagem | Troca | Decisão |
|---|---|---|
| **A. GLB da Meshy + animação procedural no Three.js** (ossos "macios" no vertex shader para pescoço e cabeça, pálpebras procedurais, um canvas fixo) | Controle total do movimento e do peso; exige ajuste fino manual | **Escolhida**: o rigging automático da Meshy atende humanoides e quadrúpedes; o Smart Rig (beta) é só no app web, sem biblioteca de animações |
| B. Smart Rig da Meshy + clipes de animação | Depende de esqueleto beta para ave; qualidade incerta; não roda pela CLI | Descartada (fica registrado o teste de "rigging check", 1 crédito, se útil) |
| C. Sequência de imagens pré-renderizadas | Sem reação real ao cursor, pesado em bytes | Descartada (usada só como fallback estático de 1 quadro) |

Para a rolagem, há uma abordagem sensata: **estender a arquitetura GSAP/ScrollTrigger existente** (`useGsap`, `gsap.context`, `matchMedia`) com módulos de movimento. Trocar de biblioteca ou adicionar rolagem suave contraria o pedido de rolagem natural.

## Arquitetura (decisões)

```
src/motion/
  motion-config.ts        tokens de movimento: profundidades, durações, eases, breakpoints
  parallax-controller.ts  camadas por atributo data-depth (um ScrollTrigger por grupo, só transform)
  section-transitions.ts  revelações: clip-path vertical/horizontal/circular, perspectiva, zoom
  gallery-scroll.ts       linha do tempo "Um dia": escala por proximidade do centro e contra-movimento
src/mascot/
  mascot-controller.ts    máquina de estados (hidden, peek, reveal, reaction, retreat) e estações
  mascot-scroll-states.ts estações por seção, ligadas por ScrollTrigger
  mascot-cursor-tracking.ts olhar limitado e amortecido; no toque, olhar guiado pela rolagem
  mascot-renderer.ts      three: carregamento sob demanda, um contexto, pausa fora de cena
  Mascot.tsx              componente React (canvas fixo + fallback estático)
```

- Um único canvas fixo para a arara, `pointer-events: none`, `aria-hidden`, dentro de um contêiner com `overflow: clip` para nunca gerar rolagem horizontal.
- Renderização só quando a arara está visível ou em transição; pausa com aba oculta; `pixelRatio` limitado (1,5 desktop, 1,25 celular).
- Estado de rolagem nunca vira estado React por quadro: as timelines atualizam objetos do controlador, que o renderizador lê no próximo quadro.
- GLB otimizado: malha ≤ ~30 mil triângulos (remesh da Meshy), texturas WebP ≤ 1024–2048 px, compressão meshopt; alvo ≤ 2 MB.

## A arara

**Visual** (do briefing): cabeça vermelha e laranja, rosto branco com linhas escuras ao redor dos olhos, bico curvo escuro, acentos amarelos, peito turquesa/azul, asa verde; realismo estilizado premium; busto em três quartos olhando para a esquerda (cabeça, pescoço, peito, parte da asa).

**Pipeline Meshy** (estimativa pela tabela oficial lida em 17/12/2026):
1. Recorte da arara do `logo-preta.webp`, espelhado, sobre fundo neutro.
2. Imagem para imagem (`nano-banana-pro`, 9 créditos) com o prompt do briefing → **pausa para aprovação do cliente**.
3. Imagem para 3D (`meshy-7.5`, textura 4K com PBR, 30 créditos).
4. Remesh para orçamento web (5 créditos). Rigging check opcional (1 crédito).
5. Otimização local do GLB e geração do fallback estático (render do próprio modelo).

**Estados**: HIDDEN (fora da tela) → PEEK (cabeça entra pela borda) → REVEAL (peito e asa) → REACTION (inclina a cabeça, pisca, segue o cursor) → RETREAT (sai pela borda).

**Estações** (poucas e intencionais; ajustadas depois de ver o layout real):
1. **Topo**: depois da entrada do título, espia pelo lado direito, abaixo do botão Reservar, olhando para o título. A primeira rolagem a faz recuar.
2. **Lazer**: surge sobre a borda da foto da piscina fixada, por cima da moldura (quebra de moldura), olhando para a água.
3. **"Um dia"**: aparece por trás de uma das fotos da linha do tempo e se esconde de novo enquanto a faixa anda.
4. **Convite final**: última aparição, olhando para os botões, e permanece.

**Movimento**: inclinação de cabeça, piscadas naturais (intervalo aleatório de 2,5–6 s), olhar para o cursor limitado a ±14° de giro e ±8° de inclinação com amortecimento, balanço sutil do corpo, leve movimento da asa. No toque: sem cursor; o olhar acompanha a direção da rolagem.

**Responsividade**: desktop completo; tablet com escala menor e sem sobreposição com texto; celular com ~30 vw, apenas estações 1 e 4, sem cursor, recua quando a barra de reserva ou um CTA está por perto.

## Mapa de movimento por seção

| Seção | Gatilho | Movimento | Duração | Objetivo |
|---|---|---|---|---|
| Topo | carga + 1ª rolagem (scrub) | título palavra a palavra (máscara + desfoque → nítido); camadas: foto/vídeo 0,3×, gotas com profundidade própria, texto 1,2×; 1ª rolagem recolhe a mídia numa janela arredondada (clip-path inset + raio) | entrada 1,4 s; recolhimento ao longo de 60% da altura | impacto nos primeiros segundos, transformação perceptível |
| Apresentação | entrada na tela (scrub) | três planos: foto principal revelada de baixo para cima, detalhe revelado da esquerda com leve giro que assenta, fato/missão subindo mais rápido | 1,2–1,6 s / scrub | assimetria e profundidade |
| Lazer | seção fixada existente, estendida | a foto da piscina "sobe a câmera" (zoom out); o painel de ofurôs entra em perspectiva (rotateX → 0); arara sobre a borda | pin ~+90% | profundidade entre piscina, ofurôs e vegetação |
| Suítes | troca de aba + entrada | foto trocada com virada 3D (rotateY + clip); painel entra em perspectiva leve | 0,9 s | sensação de folhear |
| Day Use | scrub | foto revelada em círculo a partir do ingresso; ingresso em camada mais rápida | scrub | composição imersiva, primeiro plano |
| Gastronomia | scrub | o prato começa como janela pequena e se aproxima até preencher; segunda foto entra em diagonal | scrub | entrada cinematográfica |
| Eventos | scrub | cards em leque a partir de uma pilha; plantas das salas "deitam" no chão (rotateX ~55°) | scrub | apresentação espacial |
| "Um dia" | pin horizontal existente | proporções variadas; contra-movimento da foto dentro da moldura; escala conforme chega ao centro; horários em camada mais rápida; arara atrás de uma foto | scrub | descoberta ao longo do dia (horários e fotos preservados) |
| Galeria (grade) | scrub | três colunas em velocidades diferentes | scrub | edição em profundidade |
| Avaliações, Turismo, Contato | entrada | toques leves (já existentes) | — | descanso visual |
| Convite final | scrub | foto em escala, partículas de luz sutis (CSS) e a última aparição da arara | scrub | fecho marcante |

## Testes e validação

- Manter verdes os 45 testes unitários e 88 de ponta a ponta.
- Novos: a arara não aparece com movimento reduzido nem sem WebGL (vira imagem estática); nunca cobre os CTAs (caixas não se cruzam); nenhuma rolagem horizontal de 375 a 2560 px; nenhum erro no console; o canvas da arara é um só.
- Lighthouse móvel sem queda relevante (Desempenho ≥ 85; Acessibilidade, Boas práticas e SEO 100).
- Capturas antes/depois em 1440, 768 e 375 px; prévia da Vercel do branch antes de levar à produção.

## Deixado a quem implementa

- Ajuste fino de posições e tempos de cada estação depois de ver o modelo real.
- Valores exatos de profundidade por camada (dentro de `motion-config.ts`).
- Detecção dos olhos no modelo para as pálpebras procedurais (por inspeção do GLB).
- Se o modelo da Meshy vier inadequado, parar e propor nova tentativa com custo antes de gastar.
