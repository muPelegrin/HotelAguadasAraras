# Etapa 7 — Relatório de validação

Data: 17/12/2026 (atualizado após a liberação do hotel). Build estático (`out/`), servido localmente.

## Testes automatizados

| Suíte | Resultado |
|---|---|
| Unitários (Vitest) | 44 aprovados |
| Ponta a ponta (Playwright, desktop 1440 × 900 e celular Pixel 7) | 88 aprovados (em duas execuções seguidas), 4 ignorados por serem exclusivos do outro formato |
| ESLint (regras do Next e do React Compiler) | sem erros nem avisos |
| TypeScript (`tsc --noEmit`) | sem erros |

Cobertura dos testes de ponta a ponta:

- **Reserva**: o diálogo leva à Omnibees com datas, adultos, crianças, idades e cupom. A idade de cada criança é obrigatória. Datas no passado ou check-out antes do check-in são corrigidos.
- **Day Use**: o link vai para a loja oficial. Estão listados os 6 itens incluídos e o aviso de reserva antecipada.
- **Eventos**: aparecem os 4 espaços com áreas e medidas oficiais, a capacidade do salão principal (até 700 pessoas, liberada pelo hotel) e os dois depoimentos de eventos publicados pelo hotel. O formulário exige nome e tipo de evento e monta a mensagem para o WhatsApp de eventos.
- **Suítes**: as abas funcionam com as setas do teclado, o carrossel anuncia a posição, existe o visualizador em tela cheia e a reserva cita a suíte escolhida.
- **Galeria**: filtros por categoria, visualizador com setas e zoom, retorno do foco ao fechar e a linha do tempo "Um dia", que muda de cor com a rolagem.
- **Avaliações**: links para as três plataformas, nenhuma nota sem data de conferência e os dois depoimentos de hóspedes publicados pelo hotel, com a fonte.
- **Lazer**: a piscina aparece como "temperatura ambiente" e os ofurôs como "32 °C", com a regra de agendamento.
- **Acessibilidade**: link para pular ao conteúdo, foco preso nos diálogos, Esc fecha, um único h1, títulos sem saltos de nível, ids únicos, toda imagem com texto alternativo e links externos com `rel="noopener"`.
- **Robustez**: sem erros no console em 375, 768, 1024, 1440, 1920 e 2560 px, sem rolagem horizontal, versão estática com movimento reduzido, 3D forçado sem erros e chegada por âncora (`/#day-use`) posicionada corretamente. O vídeo do hero começa a carregar pelo HTML, antes do JavaScript, e não baixa nada em economia de dados.

## Lighthouse 12 (perfil móvel: Moto G Power, 4G lento simulado), medido no build final

| Categoria | Nota |
|---|---|
| Desempenho | 88 (entre 87 e 89 em quatro execuções) |
| Acessibilidade | 100 |
| Boas práticas | 100 |
| SEO | 100 |

| Métrica | Valor |
|---|---|
| First Contentful Paint | 0,9 s |
| Total Blocking Time | 160 ms |
| Cumulative Layout Shift | 0 |
| Speed Index | 1,8 s |
| Largest Contentful Paint | 3,6 s (entre 3,6 e 3,8 s) |

O LCP marcado é o vídeo aéreo surgindo sobre a foto parada idêntica, que já aparece no primeiro carregamento. Para adiantá-lo, um script inline logo depois do `<video>` começa o download durante a leitura do HTML, sem esperar a hidratação. Usa a mesma regra de modo leve do restante do site: nada de vídeo com movimento reduzido, economia de dados, 2G/3G ou aparelho modesto. Isso levou o LCP de 3,9 para 3,6–3,8 s. Antes das otimizações, as notas eram Desempenho 77 e Acessibilidade 97 (LCP 4,2 s e TBT 360 ms). As otimizações foram: foto parada responsiva com prioridade alta, animações montadas no ócio, contraste AA e larguras intermediárias de imagem.

## Limitações conhecidas deste ambiente de teste

- O mapa do Google não carrega aqui porque `maps.gstatic.com` está bloqueado na rede desta sessão; para os visitantes, ele funciona. Nos testes, o mapa é substituído por um stub.
- O 3D foi validado com renderização por software (SwiftShader) via `?3d=force`. Em navegadores com GPU, ele liga sozinho.
