# Etapa 1 — Auditoria do Hotel Água das Araras

Data da coleta: 17/12/2026. Todas as páginas do site oficial foram lidas diretamente (HTML servido em
`https://www.aguadasararas.com.br/`), assim como o motor de reservas, a página de vendas do Day Use e o Linktree.

Legenda de status:

- **Confirmado (oficial)**: publicado pelo próprio hotel (site, dados estruturados do site, motor de reservas).
- **Confirmado (cruzado)**: publicado pelo hotel e coincidente em outra fonte independente.
- **Não verificável**: não foi possível checar nesta sessão; não é apresentado como fato no site novo.
- **Divergente**: fontes discordam; ver coluna de inconsistências.

## 1. Fontes consultadas e limitações

| Fonte | URL | Resultado |
|---|---|---|
| Site oficial (10 páginas) | aguadasararas.com.br — `/`, `/o-hotel`, `/acomodacoes`, `/day-use`, `/pacotes`, `/eventos`, `/galeria`, `/turismo`, `/contato`, `/politicas-do-hotel` | Lido integralmente, incluindo JSON-LD, CSS (tokens de cor) e JS (integração Omnibees) |
| Motor de reservas | book.omnibees.com/hotelresults?q=5501 | Responde 200; título da página "Hotel Água das Araras" — ID 5501 confirmado |
| Vendas Day Use | vendas.aguadasararas.com.br | Loja SPA (plataforma doticket); conteúdo e preços só carregam via JavaScript — preços não coletados (e não seriam publicados) |
| Linktree | linktr.ee/hotelaguadasararas | Links: site, WhatsApp 5518997012121, Instagram, Facebook (facebook.com/aguadasararas) |
| Instagram | instagram.com/aguadasararas | **Limitação**: perfil servido com bloqueio de login; publicações, Reels e posts de terceiros não acessíveis sem conta. Nenhum conteúdo foi inferido |
| Facebook | facebook.com/aguadasararas e /AguaDasArarasHotel | **Limitação**: HTTP 400 para acesso automatizado |
| Tripadvisor | tripadvisor.com.br/Hotel_Review-g2205490-d5223461 | **Limitação**: HTTP 403 (bloqueio anti-robô). Dados apenas por resultados de busca |
| Booking.com | booking.com/hotel/br/resort-agua-das-araras | **Limitação**: desafio JavaScript (HTTP 202). Dados apenas por resultados de busca |
| Google (Perfil da Empresa) | google.com | **Limitação**: busca exige JavaScript; nota e contagem não verificadas |
| Agregadores (Hotels.com, Expedia, Decolar, Trip.com, Momondo, Traveloka) | via mecanismo de busca | Notas coletadas como referência, com divergências registradas |

## 2. Matriz de informações

### Identidade e contatos

| Informação | Fonte | Status | Inconsistências |
|---|---|---|---|
| Nome: Hotel Água das Araras | Site (title, JSON-LD), Omnibees | Confirmado (cruzado) | Booking.com e Cvent ainda usam "Resort Água das Araras" na URL/título |
| Razão social: Água das Araras Hospedagem LTDA | Rodapé do site, JSON-LD | Confirmado (oficial) | — |
| CNPJ 65.297.860/0001-84 | Rodapé do site, JSON-LD `taxID` | Confirmado (oficial) | — |
| Endereço: Estrada do Sapé, km 01, S/N, Zona Rural, Paraguaçu Paulista - SP, CEP 19714-899 (próximo à Etec) | Site (home, contato, JSON-LD) | Confirmado (oficial) | Booking/Expedia: "Sape Road km 1, CEP 19700-000"; brasillocais: "PGP-060". Usamos o endereço oficial |
| Coordenadas -22.4190133, -50.6058379 | JSON-LD e iframe de mapa do site | Confirmado (oficial) | — |
| Recepção (18) 3361-2121 | Site, Momondo | Confirmado (cruzado) | — |
| WhatsApp reservas (18) 99701-2121 | Site, Linktree | Confirmado (cruzado) | — |
| Eventos (18) 99776-5107 (telefone e WhatsApp) | Página Contato e Eventos | Confirmado (oficial) | — |
| E-mail reservas@aguadasararas.com.br | JSON-LD + e-mails ofuscados (Cloudflare) decodificados | Confirmado (oficial) | O bloco "Eventos" da página de contato também aponta para reservas@ |
| Instagram @aguadasararas | Site, Linktree | Confirmado (cruzado) | — |
| Facebook | Site: facebook.com/AguaDasArarasHotel · Linktree e briefing: facebook.com/aguadasararas | **Divergente** | Usamos o endereço do site oficial; recomenda-se o hotel confirmar o perfil canônico |
| Tripadvisor / Booking (links) | `sameAs` do JSON-LD do site | Confirmado (oficial) | — |

### Lazer e estrutura

| Informação | Fonte | Status | Inconsistências |
|---|---|---|---|
| 1 piscina principal em temperatura ambiente | Site (várias páginas, meta description) | Confirmado (oficial) | Não é aquecida — nunca apresentar como aquecida |
| 3 ofurôs a 32 °C, sob as árvores | Site (home, JSON-LD "3 ofurôs aquecidos (32 °C)") | Confirmado (oficial) | Políticas: "Sauna e Ofurô: utilização mediante disponibilidade e agendamento prévio na recepção" |
| Funcionamento das piscinas 10h–22h | Políticas do Hotel | Confirmado (oficial) | — |
| Toalhas gratuitas na recepção, exceto Day Use | Políticas do Hotel | Confirmado (oficial) | — |
| Bar molhado ("Drinks & Caipirinhas") | Site (grid de estrutura, JSON-LD) | Confirmado (oficial) | Booking cita "pool bar" — coerente |
| Restaurante com gastronomia caseira ("afetiva") | Site | Confirmado (oficial) | Site também usa "alta gastronomia" no rodapé — mantivemos "caseira" (termo predominante) |
| Redário em meio à natureza | Site | Confirmado (oficial) | — |
| Playground infantil, quadra de areia | Day Use (lista de itens), JSON-LD | Confirmado (oficial) | — |
| Recreação ("Estrutura para Recreação", "Recreação infantil monitorada" em pacotes) | Site | Confirmado (oficial) | Recreação monitorada aparece vinculada a pacotes/datas — não prometemos recreação diária |
| Pet Friendly | Home ("Hotel Pet Friendly"), JSON-LD `petsAllowed: true`, Momondo | Confirmado (cruzado) | **Nenhuma regra, taxa ou porte publicado** nas Políticas. Site novo mostra o selo e orienta consultar a Central |
| Sauna | Citada só nas Políticas; Expedia cita "steam room" | Não verificável | Não apresentada como atração |
| Wi-Fi gratuito, estacionamento gratuito | JSON-LD, Day Use | Confirmado (oficial) | Avaliações recorrentes criticam a qualidade do Wi-Fi/sinal |
| Sala de recreação interna (foto com pebolim e piscina de bolinhas) | Galeria oficial (foto IMG_20231127_140532) | Foto oficial sem texto descritivo | Usada só na galeria, com legenda descritiva do que se vê |
| "57 acomodações" | Hotels.com | Não verificável | Não utilizado |

### Acomodações (comodidades iguais nas quatro categorias: ar-condicionado, Wi-Fi gratuito, frigobar abastecido, cofre eletrônico, TV, secador de cabelo, 220 V)

| Categoria | Capacidade | Texto oficial | Fotos oficiais | Status |
|---|---|---|---|---|
| Suíte Deluxe | até 4 | "Nossa acomodação mais exclusiva. Ampla, climatizada com requinte, enxoval de altíssima qualidade e vista privilegiada." | 4 (640×426) | Confirmado (oficial) |
| Suíte Standard Duplo | até 2 | "Projetada para proporcionar tranquilidade e noites de sono restauradoras em ambiente reservado e silencioso." | 4 | Confirmado (oficial) |
| Suíte Piscina Família | até 5 | "Com localização privilegiada a poucos passos da área de piscina e ofurôs, acomoda famílias maiores com conforto." | 4 | Confirmado (oficial) |
| Suíte Standard Triplo | até 3 | "A combinação perfeita entre funcionalidade e descanso para grupos de amigos ou casais com um filho." | 4 | Confirmado (oficial) |

Observação: as fotos das suítes no site oficial têm apenas 640×426 px. O motor de reservas oficial (Omnibees, `media.omnibees.com/Images/5501/RoomTypes/`) publica as mesmas fotos em até 1000×667 px. Com o uso liberado pelo hotel em 17/12/2026, 11 das 16 fotos foram trocadas pela versão de 1000 px, depois de comparação visual confirmar que são as mesmas imagens. As outras 5 (banheiros e armários) são cortes horizontais de fotos verticais de 667 px de largura, sem ganho de resolução. Fotos maiores ainda dependem dos originais do hotel. A Omnibees também lista uma "Suíte Standard Piscina Triplo", ausente do site oficial; ela não foi acrescentada.

### Day Use

| Informação | Fonte | Status |
|---|---|---|
| Modalidade "Day Use Completo", sem pernoite | /day-use | Confirmado (oficial) |
| Inclui: café da manhã no restaurante; piscina principal (temperatura ambiente); ofurôs em meio às árvores; redário, playground infantil e quadra de areia; almoço completo; estacionamento e Wi-Fi | /day-use | Confirmado (oficial) |
| Reserva antecipada obrigatória — vagas limitadas por dia | /day-use | Confirmado (oficial) |
| Compra online em vendas.aguadasararas.com.br | /day-use, rodapé | Confirmado (oficial) |
| Tarifas para grupos, empresas, escolas, igrejas e agências — via Central | /day-use | Confirmado (oficial) |
| Toalhas não fornecidas no Day Use | Políticas | Confirmado (oficial) |
| Preços | Loja doticket (JS) | Não coletados — não publicados |

### Eventos

| Espaço | Dados oficiais | Status | Inconsistências |
|---|---|---|---|
| Salão Água das Araras | Maior espaço, eventos sociais e corporativos; entrada privativa; climatização adiabática; banheiros masc./fem.; espaço cozinha; gerador para locação; 220 V | Confirmado (oficial) | "Espaço para 700 Pessoas" (grid) e "Salão de eventos para até 700 pessoas" (JSON-LD). O briefing pedia confirmação; **o hotel liberou o uso das informações em 17/12/2026** → exibido como "Até 700 pessoas" |
| Sala Copaíba | 293 m² (19,30 × 15,35 × 3,00 m); antessala para coffee break e credenciamento; 14 aparelhos de ar; mobiliário configurável; entrada privativa | Confirmado (oficial) | — |
| Sala Araucária | 210 m² (13,70 × 15,35 × 2,60 m); térrea; iluminação natural; 7 aparelhos de ar-condicionado; tela para projeção; mobiliário configurável; Wi-Fi | Confirmado (oficial) | — |
| Sala Ipê | 70 m² (10,20 × 6,60 × 3,00 m); reuniões de diretoria, workshops e minicursos; climatização silenciosa; luz natural; Wi-Fi; 220 V | Confirmado (oficial) | — |
| Formulário de orçamento do site atual | POST para `api/enviar-formulario.php` (backend próprio) | — | Endpoint de outro domínio; o site novo usa WhatsApp de eventos (canal oficial) para não simular envio |

### Pacotes (datas oficiais)

| Pacote | Período | Status |
|---|---|---|
| Natal | 23/12/2026 a 27/12/2026 — recreação, ceia de Natal, chegada do Papai Noel | Confirmado (oficial), vigente |
| Ano Novo / Réveillon | 30/12/2026 a 03/01/2027 — ceia especial, queima de fogos, música ao vivo | Confirmado (oficial), vigente |
| Férias, Dia dos Pais, Independência, Dia das Crianças, Halloween, Proclamação, Consciência Negra | Encerrados em 2026 | Confirmado (oficial), encerrados — não exibidos |

Os pacotes vigentes vencem em 03/01/2027. No site novo, cada pacote tem data de término nos dados e deixa de aparecer automaticamente após ela.

### Políticas (resumo do que é publicado)

- Check-in a partir das 14h; check-out até 12h (tolerância de 10 min); early/late sob consulta. **Confirmado (oficial)**, também no JSON-LD e em Momondo.
- Crianças: 0–2 anos cortesia; 1ª criança de 3–12 anos cortesia; demais 3–12 tarifa especial; 13+ tarifa adulto. **Confirmado (oficial)**.
- Hospedagem de menores conforme ECA (documentação obrigatória). **Confirmado (oficial)**.
- Lei do silêncio 22h–07h; proibido fumar em áreas fechadas; taxa rolha. **Confirmado (oficial)**.
- Política de cancelamento completa (30 dias / 7 dias / 48 h / no-show / feriados). **Confirmado (oficial)**. O site novo resume e direciona para a página oficial de políticas.

### Turismo regional (conforme página /turismo do hotel)

| Atrativo | Texto do hotel | Verificação externa |
|---|---|---|
| Jardim das Cerejeiras & Fonte Luminosa | Criado pela colônia japonesa no fim dos anos 1950; floração em julho; Fonte Luminosa ao lado | Jardim confirmado (Buser, Av. Brasil, centro). Fonte: indício de proximidade com a antiga estação |
| Grande Lago | Parque Aquático Prefeito Benedicto Benício; 20 quiosques, pedalinhos, praia de areia, quadras, pista de caminhada, marina; contato (18) 99729-6790 | Nome e caráter municipal confirmados por decreto municipal; praia e quiosques confirmados |
| Maria Fumaça | Locomotiva histórica; "disponível apenas para visitação" | **Divergente**: guia municipal cita passeios de trem turístico aos fins de semana e aviso (sem data) de suspensão por manutenção. Usamos o texto do hotel e recomendamos confirmar |
| Igreja Matriz | No centro da cidade | Sem verificação externa |
| Tocha Olímpica | Exposta no ginásio municipal; visitas no fim de semana com agendamento | Sem verificação externa |
| Casa dos Artesãos | Feira e loja permanente de artesanato local | Documento municipal cita "Casa do Artesão" na antiga estação — nome próximo, não confirmado |
| Distâncias hotel → atrativos | Não publicadas | Não exibidas |
| Fotos dos atrativos | Não há fotos reais dos atrativos no site do hotel | Seção construída sem fotografias de terceiros; cada atrativo leva ao Google Maps |

### Reputação e avaliações

| Plataforma | Dado encontrado | Status | Inconsistências |
|---|---|---|---|
| Google | Briefing: 4,6/5 · ~1.106 avaliações | **Não verificável** nesta sessão | Não exibido como número; o site novo leva o visitante ao perfil no Google |
| Tripadvisor | 4,0/5 (118, 146 ou 148 avaliações, conforme a página indexada); "nº 1 de 1 B&B/pousada" na cidade | Divergente entre snapshots | Não exibido como número |
| Booking.com | 8,3/10 com 102 avaliações (busca); agregador Hichee: 4,4/5 com 115 | Divergente | Não exibido |
| Hotels.com / Expedia | 9,4–9,6/10 ("Exceptional") | Divergente entre páginas | Não exibido |
| Decolar | 9,4 (30 usuários) | Busca | Não exibido |
| Trip.com | 8,8 (41 avaliações) | Busca | Não exibido |
| Momondo | 8,7 (201–203 opiniões) | Busca | Não exibido |
| Site oficial — contador "4.8★ Satisfação de Hóspedes" | Sem fonte declarada | Não verificável | Não utilizado |
| Site oficial — depoimentos ("Leandro A." Tripadvisor, "Sandra & Família" Booking, "Camila Martins" Google Reviews, "Célia & Marcos Garms" Bodas de Prata) | Publicados pelo hotel na home e em /eventos, sem link para a avaliação original | Confirmado (oficial, liberado pelo hotel em 17/12/2026) | Citados sem edição, com o rótulo de fonte que o hotel usa e a nota "Depoimentos publicados pelo hotel". Hóspedes em Avaliações; eventos em Eventos |

**Temas recorrentes nas avaliações públicas** (síntese de resultados de busca de Tripadvisor, Booking, Decolar, Trip.com e Brasil Locais; trechos literais não puderam ser conferidos):

- Elogios frequentes: cordialidade da equipe; equipe de recreação, sobretudo com crianças; limpeza dos quartos; piscina; café da manhã e jantar; ambiente de natureza, afastado do centro.
- Pontos de insatisfação recorrentes: Wi-Fi e sinal de celular fracos; avaliações antigas (2015–2016) com atraso na liberação de quartos; críticas pontuais à limpeza da piscina e de um ofurô (2022), a poucos guarda-sóis e a uma refeição considerada cara; custo-benefício com a menor nota entre os critérios (ExploraAI 7,8).

**Decisão para o site**: a seção de reputação mostra *onde* ler as avaliações reais (Google, Tripadvisor, Booking), com links diretos, os depoimentos que o próprio hotel publica (liberados em 17/12/2026) e os temas mais citados pelos hóspedes, sem notas. As notas ficam em `src/data/reputation.ts` com o campo `verifiedAt` vazio; uma nota só aparece quando o hotel conferir e preencher valor e data.

## 3. Identidade visual observada

- **Logotipo** (`logo_branca.webp`, `logo_preta.webp`, `favicon.png`): arara com cabeça em degradê vermelho → laranja → amarelo, asa azul-petróleo → verde, sol amarelo ao fundo e folha verde; lettering manuscrito "Água das Araras" com onda azul-clara e "HOTEL" em versais espaçadas. Preservado sem alterações.
- **Tokens do site atual** (`main.css`): primária verde `#1b7e57` / `#115d3f`, acento laranja `#E86C1F`, fundos creme `#FBF9F5` / `#F3EFE7`, tipografia Open Sans.
- **Fotografia**: luz tropical saturada, céu azul profundo, piscina azul-cobalto, gramado verde intenso, mata de árvores altas, pôr do sol alaranjado refletido na piscina.
- **Comunicação de pacotes**: mascote de arara em estilo cartoon 3D (Natal/Ano Novo). O briefing pede 3D não infantil → o site novo não reutiliza o mascote.

## 4. Ativos reais coletados (site oficial)

69 arquivos: logotipos, vídeo aéreo de drone (`hero_drone.mp4`, 1280×720, 21,8 s, 4,4 MB) e seu pôster, 34 fotos da galeria com as categorias oficiais (O Hotel & Lazer, Hospedagens, Apartamentos, Gastronomia, Eventos), 16 fotos de suítes, 4 fotos de eventos e as imagens de destaque da home. Nenhuma imagem de banco de imagens foi usada para representar o hotel.

## 5. Integrações verificadas

- **Reservas**: `https://book.omnibees.com/hotelresults?q=5501&NRooms=1&ad={adultos}&CheckIn={DDMMAAAA}&CheckOut={DDMMAAAA}[&ch={n}&ag={idade1;idade2}][&Code={cupom}]`. São os mesmos parâmetros do widget do site oficial (`main.js`); a URL parametrizada responde 200 com a página do hotel.
- **Day Use**: `https://vendas.aguadasararas.com.br/`.
- **WhatsApp reservas**: `https://wa.me/5518997012121`. **WhatsApp eventos**: `https://wa.me/5518997765107`.
- **Mapa**: embed do Google Maps a partir das coordenadas oficiais.

## 6. Pendências para o hotel confirmar antes da publicação

1. ~~Capacidade do Salão Água das Araras~~ (liberada pelo hotel em 17/12/2026: até 700 pessoas). Falta a capacidade de cada sala por formato.
2. Nota e número atuais de avaliações no Google, Tripadvisor e Booking, para preencher `reputation.ts`.
3. Perfil canônico do Facebook (`/AguaDasArarasHotel` ou `/aguadasararas`).
4. Condições para hospedagem com pets (porte, taxa, áreas permitidas).
5. Situação atual da Maria Fumaça (somente visitação ou passeios).
6. Originais em alta resolução das suítes (hoje até 1000 px, vindas do motor de reservas) e fotos dos atrativos turísticos.
7. Horários do restaurante (não publicados; o site não os inventa).
