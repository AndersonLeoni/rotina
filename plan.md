# Plano de implementação — Ritmo

## Objetivo e comportamento

Aplicativo móvel Android em português para acompanhar a formação pessoal, a rotina de triathlon, hábitos, leituras e um mapa de futuro com base na planilha anexada. O foco semanal de estudos é **7h50**: Espanhol 3h20, curso.dev 2h, DIO 1h, Projeto prático 30min e Liderança/arquitetura 1h. O app terá seis áreas de navegação: **Hoje**, **Check-in**, **Curso.dev**, **Roadmap**, **Hábitos** e **Leituras**.

- **Hoje:** resumo do avanço sobre a meta semanal, distribuição planejada por formação, navegação pelos dias da semana e lista diária de tarefas com duração, foco, marcação de conclusão e campo de notas por tarefa.
- **Check-in:** registro diário de natação, corrida/bike/treino, fortalecimento e recuperação; notas do dia e revisão semanal editável. A rotina física aparece somente como referência da planilha, subordinada à planilha atual do treinador.
- **Curso.dev:** nove marcos organizados pelos quatro circuitos, cada um com status, data de início, data de conclusão, tempo investido e notas editáveis.
- **Roadmap:** quatro períodos (meses 1–3, 4–6, 7–9, 10–12), com focos de curso.dev, DIO, liderança/estratégia e entrega prática; inclui o critério de avanço da planilha.

Os dados variáveis ficam no AsyncStorage do dispositivo, indexados por semana local (segunda a domingo). A agenda e o roadmap são referências estáticas derivadas da planilha. Não exigir cadastro ou internet para consultar/atualizar check-ins, tarefas e progresso. Uma observação da semana mantém revisão e anotações recuperáveis entre abas e reinícios.

## Implementação e estrutura

Preservar o starter Expo Router / React Native / TypeScript / NativeWind do projeto, sem trocar framework nem alterar portas ou identificadores gerados.

- `app/(tabs)/_layout.tsx`: seis tabs compactas, ícones nativos e navegação inferior adequada a uso com uma mão.
- `app/(tabs)/index.tsx`: tela Hoje, seleção de dia/semana, metas, progresso e cartões de tarefas.
- `app/(tabs)/check-in.tsx`: check-ins de treino por dia, observações e revisão de domingo.
- `app/(tabs)/curso.tsx`: marcos curso.dev e editor de status, datas, tempo investido e notas.
- `app/(tabs)/roadmap.tsx`: roadmap acadêmico de 12 meses fiel à planilha, complementado por `components/future-map.tsx` para marcos pessoais editáveis por horizonte de vida.
- `lib/study-plan.ts`: fonte única de carga semanal, tarefas, atividades físicas de referência, marcos do curso e roadmap, com IDs estáveis.
- `lib/tracker-store.tsx`: tipos, hidratação e persistência local com AsyncStorage, atualizações imutáveis e estado de carregamento/erro.
- `components/`: componentes reutilizáveis para cabeçalhos, navegação semanal, progresso, tarefas editáveis e seletores de status.
- `assets/images/`: identidade visual nativa Expo (ícone e referências configuradas em `app.config.ts`).

## Design

Três direções consideradas (probabilidades amostradas nas caudas da distribuição): **diário editorial de performance** (0,06), **caderno de campo minimalista** (0,04), **telemetria esportiva neo-brutalista** (0,03). Escolhida: **diário editorial de performance**.

- **Movimento de design:** editorial esportivo contemporâneo, entre diário de treino e caderno de aprendizagem; informação precisa com calor humano, sem aparência de painel corporativo.
- **Princípios centrais:** (1) progresso legível em poucos segundos; (2) registro diário sem atrito e confortável para o polegar; (3) estudar e treinar são frentes coordenadas, não confundidas; (4) não perder anotações nem alterar metas originais sem intenção.
- **Filosofia de cores:** base grafite/azul-noite e superfícies escuras em camadas para sensação de foco; ciano vivo para ação e progresso, violeta para variação, menta para formação/conclusão e dourado para recompensas; bordas suaves e contraste forte sem excesso de cartões.
- **Paradigma de layout:** cabeçalho editorial alinhado à esquerda, carga semanal como faixa de progresso larga, trilho horizontal dos sete dias e tarefas empilhadas por horário/tema; detalhes se abrem dentro da tarefa para editar notas, evitando telas em grade centralizada.
- **Elementos de assinatura:** (1) faixa de avanço semanal com segmentos por categoria; (2) marcador coral vertical nas tarefas selecionadas/concluídas; (3) pares de pequenos marcadores que distinguem “estudo” e “treino”.
- **Filosofia de interação:** toques de uma mão; um toque conclui/desmarca; notas são editáveis no próprio cartão; seletor de dia e status são grandes o suficiente para toque; gravação automática com feedback discreto; controles editáveis nunca escondidos atrás de gestos não descobertos.
- **Animação:** transições curtas de 160–220 ms para estado de conclusão e expansão do campo de notas, preenchimento suave da barra de progresso; sem animações contínuas ou efeitos que atrasem o check-in; respeitar preferências de movimento do sistema quando possível.
- **Tipografia:** família sem serifa do sistema para labels e corpo, com hierarquia por peso; títulos de seção curtos em serifada de sistema para tom editorial. Números da carga em peso semibold/tabular; texto de foco e notas com boa altura de linha.
- **Essência da marca:** “Seu ritmo, visível: formação e triathlon em um só diário semanal.” Personalidade: disciplinada, humana, clara.
- **Voz da marca:** títulos objetivos, microcopy encorajador sem cobrança. Exemplos: “Um passo bem registrado conta.” e “O plano orienta; seu treinador define a carga.”
- **Marca e ícone:** símbolo sem texto que une uma linha rítmica de três segmentos (triathlon) a uma forma de página aberta, com um pequeno ponto de progresso; base marinho, traço marfim, acento coral. Silhueta simples legível em tamanho de launcher, sem cantos arredondados pré-aplicados.
- **Cor de marca:** ciano `#43C7F1` — energia de avanço e clareza, usado em pequenas doses sobre a base marinho/grafite.

## Restrições relevantes

- Mobile Dev usa o starter Expo fixo e os listeners gerenciados em `8081` (Metro) e `3000` (API); não executar build nativo Android/EAS dentro do Sandbox.
- Build de APK/AAB é uma ação de Dashboard sobre o código/configuração aceitos. Um APK só será declarado como entregue se o resultado de build realmente fornecer o artefato.
- Persistência de produto local (AsyncStorage); não conectar login nem introduzir uso de backend para os check-ins.
- Preservar o total e as parcelas planejadas da planilha. A planilha identifica a rotina de treinos como referência e remete a carga/intensidade ao treinador.


## Evolução visual e funcional — hábitos, leitura e gamificação

A referência visual enviada substitui a direção cromática clara da primeira versão para esta evolução: interface móvel escura e enérgica, com base grafite/azul-noite, painéis em camadas, acentos ciano e violeta, destaques menta/verde e dourado para recompensas. O painel de hábitos terá um destaque de sequência em formato circular, progresso diário, pequenos chips e cartões coloridos por hábito; evitar fundos ruidosos e manter contraste, legibilidade e controles de toque claros. Aplicar o novo sistema de superfícies e estados também a Hoje, Check-in, Curso.dev e Roadmap. A navegação passa a incluir seis destinos: Hoje, Check-in, Curso.dev, Roadmap, Hábitos e Leituras, com ícones e rótulos compactos legíveis em telas estreitas.

- **Hábitos:** permitir cadastrar um hábito com nome, ícone e dias-alvo, exibir os hábitos ativos e permitir marcar/desmarcar o cumprimento em cada data local; apresentar histórico semanal e sequência atual. Persistir cadastro e check-ins no AsyncStorage; arquivar/remover um hábito não deve apagar os check-ins dos demais.
- **Leituras:** permitir cadastrar e editar livro com título, autor opcional, data de início, data de conclusão opcional, status e bloco de notas; permitir marcar como concluído e remover cadastro com confirmação nativa/controle adequado. Validar datas e aceitar livros em andamento sem data final. Persistir no dispositivo e listar progresso/leituras atuais.
- **Gamificação:** derivar XP do estado registrado, sem emitir recompensas repetidas por toques: +10 XP por tarefa de estudo concluída, +10 XP por check-in de hábito em uma data e +50 XP por livro concluído. Exibir total de XP, nível (100 XP por nível, iniciando no nível 1), progresso até o próximo nível, sequência de dias com ao menos um hábito concluído e conquistas desbloqueadas por marcos de consistência e leitura. Reverter uma conclusão também reverte o XP derivado.
- **Compatibilidade e estrutura:** estender `lib/tracker-store.tsx` mantendo a chave atual e a leitura dos campos já existentes; durante a hidratação, valores ausentes para hábitos e livros recebem defaults vazios, sem sobrescrever check-ins, tarefas, revisão semanal ou curso.dev antigos. Novas telas em `app/(tabs)/habitos.tsx` e `app/(tabs)/leituras.tsx`; componentes reutilizáveis em `components/ritmo-ui.tsx` ou em módulos próprios, conforme tamanho.
- **Semântica dos dados:** usar chaves de data local `YYYY-MM-DD`; data de início obrigatória para livro, data final opcional e posterior/igual à inicial; todas as estatísticas derivadas devem contar dados existentes sem alterar os registros.


## Incremento — sugestões de hábitos, capas de livros e mapa de futuro

- **Sugestões de hábitos:** exibir uma lista curta e acessível de hábitos iniciais (por exemplo, beber água, leitura, movimento, sono e estudo) com checkbox para adicioná-los à rotina do usuário; ocultar os que já foram adicionados, sem impedir a criação/edição de hábitos próprios. Cada um continua usando os check-ins diários por data e a pontuação já definida.
- **Capas de livros:** permitir escolher foto da biblioteca de imagens do dispositivo, ver a miniatura no formulário e na lista, substituir/remover a capa e manter os arquivos disponíveis após reinício. A referência persistida deve apontar para arquivo local do app (não armazenar a imagem inteira no JSON do AsyncStorage); livros sem capa continuam válidos. Solicitar permissão somente quando necessário e permitir continuar sem imagem.
- **Mapa de futuro:** preservar os quatro períodos acadêmicos de 12 meses e incluir estágios de horizonte mais amplo: agora–12 meses, 1–3 anos, 3–5 anos e 5+ anos. Separar áreas da vida (carreira/formação, saúde/bem-estar, finanças e vida pessoal/projetos) e permitir adicionar/editar marcos com título, horizonte, área, prazo opcional, cursos/recursos e notas. Usar a formação e os cursos atuais como referência inicial; metas pessoais futuras devem ser editáveis, sem inventar compromissos ou datas para o usuário.
- **Persistência/migração:** manter `ritmo.tracker.v1`, adicionar URI local da capa ao livro e uma coleção independente de marcos do mapa futuro; defaults ausentes devem manter dados anteriores intactos. Não escrever binários/base64 de fotos no AsyncStorage.
