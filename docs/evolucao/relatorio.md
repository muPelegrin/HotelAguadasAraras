# Evolução imersiva — relatório de entrega

Data: 17/12/2026 · Branch: `claude/evolucao-imersiva` · Base: a versão publicada em https://hotel-agua-das-araras.vercel.app (commit `6c6f19f`).

Design: [docs/superpowers/specs/2026-12-17-evolucao-imersiva-design.md](../superpowers/specs/2026-12-17-evolucao-imersiva-design.md) · Plano: [docs/superpowers/plans/2026-12-17-evolucao-imersiva.md](../superpowers/plans/2026-12-17-evolucao-imersiva.md)

## O que mudou

A rolagem passou a ter uma técnica diferente em cada seção, e a arara do logotipo virou uma personagem que espia pela borda direita. Conteúdo, paleta, fotos, funções comerciais e a água 3D (gotas do topo e piscina interativa) foram preservados.

| Seção | Gatilho | Movimento | Objetivo |
|---|---|---|---|
| Topo | carga + primeira rolagem | Título entra palavra por palavra, saindo do desfoque (CSS, fora do caminho do LCP). Foto e vídeo, gotas 3D, texto e coordenadas em velocidades diferentes. A primeira rolagem recolhe a mídia numa janela arredondada, a mesma forma de onde ela se abre na chegada. | Impacto nos primeiros segundos; transformação perceptível na primeira rolagem |
| Apresentação | rolagem (scrub) | Foto principal revelada de baixo para cima; foto de detalhe surge da direita com giro que assenta; a missão flutua à frente. | Assimetria e três planos |
| Lazer | seção fixada (desktop) | Em dois tempos: "a câmera sobe" (a foto sai do zoom) e o cartão dos ofurôs (32 °C) se ergue em perspectiva sobre a borda da água. No celular, o cartão entra sem fixação. | Profundidade entre piscina e ofurôs |
| Suítes | troca de aba + entrada | Troca de suíte como virar uma página (giro no eixo vertical + revelação); o bloco entra em perspectiva uma vez. | Sensação de folhear |
| Day Use | rolagem (scrub) | A foto se abre num círculo que nasce no centro do ingresso; o ingresso fica num plano mais próximo. | Composição imersiva com primeiro plano |
| Gastronomia | rolagem (scrub) | O prato começa numa janela pequena e cresce até a moldura enquanto a foto recua ("chegar perto da mesa"); o salão se revela de cima para baixo; a foto noturna entra em diagonal. | Entrada cinematográfica |
| Eventos | rolagem (scrub) | As plantas das salas começam deitadas no chão, em perspectiva, e se erguem enquanto o traço é desenhado; os cartões das salas saem de uma pilha em leque. | Apresentação espacial |
| "Um dia" (galeria) | trilha horizontal fixada (existente) | Proporções alternadas; a parada no centro cresce; a foto desliza dentro da moldura no sentido contrário; o horário anda à frente. Horários e fotos preservados. | Descoberta ao longo do dia |
| Galeria (grade) | rolagem (scrub, desktop) | Cada coluna anda numa velocidade. | Edição em profundidade |
| Convite final | rolagem | Foto assentando, título à frente e luzes discretas como reflexos da piscina (CSS, desligadas com movimento reduzido). | Fecho marcante |

Folhas de quadros: [movimento-por-secao.jpg](movimento-por-secao.jpg) · comparação estática: [antes-depois-1440.jpg](antes-depois-1440.jpg), [antes-depois-768.jpg](antes-depois-768.jpg), [antes-depois-375.jpg](antes-depois-375.jpg) (a evolução é sobretudo movimento, que um quadro parado mostra pouco).

## A arara

- **Decisão do cliente:** a conta Meshy está no plano gratuito, e a API recusou a criação ("Task creation on the free plan is no longer supported"). Nenhum crédito foi consumido; o saldo continua em 66. O cliente escolheu seguir com a arara do logotipo em 2D.
- **O desenho:** vetorização semântica da arara do `logo-preta.webp`. Ela foi recortada, teve o sol e a folha removidos e foi espelhada para olhar para o conteúdo. As regiões do próprio desenho (corpo, asa, linhas, rosto e partes escuras) viraram formas limpas, com os degradês medidos no logo, e os vãos transparentes do logo foram preservados. Resultado: `public/mascot/arara.svg`, com 35 KB (14 KB comprimido), nítido em qualquer tela. Comparação com o logo: [arara-vetor-x-logo.jpg](arara-vetor-x-logo.jpg). Script reproduzível: `scripts/mascot/vectorize-arara.py`.
- **Partes animadas:** pupila própria (olhar), pálpebra branca recortada no anel do olho (piscadas de 2,5 a 6 s) e asa (bate ao aparecer). A respiração e o balanço ficam em CSS, no compositor.
- **Estados:** escondida → espia → aparece → reage (inclina a cabeça quando o cursor chega perto) → recua.
- **Estações** (quadros: [arara-estacoes.jpg](arara-estacoes.jpg)):
  1. **Topo:** espia pela direita depois da entrada do título e recua na primeira rolagem.
  2. **Lazer:** surge por trás do cartão dos ofurôs. O cartão recorta a arara, que parece sair de trás da foto (quebra de moldura).
  3. **"Um dia":** espia por cima da foto das 16:53 e se esconde atrás dela quando a foto passa pela trilha.
  4. **Convite final:** olha para os botões e permanece.
- **Regras:**
  - Nunca cobre botões, títulos (medidos pelas linhas de texto), o WhatsApp ou a barra de reserva: um desvio automático a empurra para fora.
  - Não recebe cliques e não gera rolagem horizontal.
  - No celular é menor, aparece só no topo e no final, acima do texto, e acompanha a rolagem com o olhar.
  - Com movimento reduzido fica parada, sem piscar nem respirar.
  - O laço de quadros dorme quando ela está parada e acorda só para transições, olhar, piscadas e asa.
  - Não usa contexto WebGL.

## Arquitetura

- `src/motion/`: `motion-config.ts` (profundidades, recortes puros), `parallax-controller.ts` (camadas por `data-depth`), `section-transitions.ts` (revelações e perspectiva), `gallery-scroll.ts` (profundidade da trilha).
- `src/mascot/`: `mascot-states.ts` (estados e poses), `mascot-cursor-tracking.ts` (olhar limitado), `mascot-scroll-states.ts` (estações), `mascot-controller.ts` (estado vivo, amortecimento, piscadas), `mascot-renderer.ts` (desenho do SVG), `Mascot.tsx` (componente).
- `src/hooks/idle-queue.ts`: as animações das seções (e, por último, a arara) são montadas no ócio numa fila única, uma de cada vez, cedendo a vez ao navegador. Isso evitou tarefas longas e manteve o TBT no nível anterior.
- Mesma base de antes: GSAP + ScrollTrigger com `gsap.context` e `matchMedia` (limpeza automática), rolagem nativa, nenhuma dependência nova de execução.

## Testes e medições

| Verificação | Resultado |
|---|---|
| Unitários (Vitest) | 67 aprovados (eram 45) |
| Ponta a ponta (Playwright: desktop 1440, tablet 768 e celular Pixel 7) | 132 aprovados, 12 ignorados por serem exclusivos de outro formato; rodadas completas seguidas verdes |
| TypeScript e ESLint | sem erros |
| Lighthouse móvel (3 rodadas) | Desempenho 87–89 · Acessibilidade 100 · Boas práticas 100 · SEO 100 · CLS 0 (0,001 numa rodada) · TBT 90–170 ms · LCP 3,8 s |
| Console | sem erros em 375, 768, 1024, 1440, 1920 e 2560 px |

Novos testes cobrem, entre outros: a janela da primeira rolagem; o título palavra por palavra mantendo o texto acessível; cada seção terminando com as fotos abertas; o cartão dos ofurôs no palco fixado e no celular; a virada das suítes; o leque e as plantas; a profundidade da trilha; as luzes do final com e sem movimento reduzido; a arara em cada estação, sem cobrir CTAs e títulos, atrás das fotos, com um único SVG, sem canvas, parando quando escondida e parada com movimento reduzido; o redimensionamento de 1440 para 800 px no meio da página; e o laço da arara descansando quando ela está parada atrás de uma foto.

## Skills e ferramentas usadas

- **Superpowers:** brainstorming (proposta e aprovação), writing-plans (plano em 11 tarefas), executing-plans (execução com registro de decisões), test-driven-development (cada tarefa com teste falhando antes) e verification-before-completion.
- **frontend-design:** contenção (uma técnica por seção, ousadia concentrada no topo e na arara), sem entradas genéricas repetidas.
- **meshy-3d-agent:** CLI oficial 0.4.0, login pelo navegador, saldo, tabela de preços e modelos atuais (`meshy-7.5`). Bloqueado pelo plano gratuito da conta.
- **Ferramentas de build fora do projeto:** vtracer (vetorização), svgo (otimização do SVG) e Lighthouse 12.

## Revisão final

Feita por mim mesmo, a mesma sessão que implementou (sem revisor independente, que seria mais forte). Ela encontrou e corrigiu, com teste antes: o laço de quadros da arara rodava sem parar nas estações em que ela fica atrás de uma foto, mesmo com a página parada. Itens menores registrados, sem correção:
- um temporizador interno do topo não é cancelado ao desmontar (inofensivo);
- ao redimensionar para a largura de celular com a arara na piscina ou em "Um dia", ela só recua ao sair da estação;
- a origem do círculo do Day Use, as velocidades das colunas da grade e a escala da janela do topo usam a geometria do momento da montagem até a próxima montagem;
- as linhas do rosto da arara vetorial são um pouco mais grossas que no logo.

## Limitações

- A arara é 2D (vetor do logo), por decisão do cliente diante do plano gratuito da Meshy. Com o plano Pro, o pipeline 3D descrito no design pode ser retomado: conceito 2D, modelo 3D, malha reduzida e animação procedural.
- A vetorização deixa as linhas do rosto um pouco mais grossas que no logo original; o desenho, as cores e os vãos se mantêm.
- O LCP segue em 3,8 s no 4G lento simulado. É o vídeo aéreo surgindo sobre a foto idêntica, que aparece em 0,9 s, como antes.
- Os dois testes de WebGL forçado (renderização por software) rodam em série entre si, porque disputavam a CPU. Em produção, renderizadores por software ficam com a versão estática.
- A prévia da Vercel do branch exige login na conta do time; a produção só muda quando o branch for levado para a `main`.
