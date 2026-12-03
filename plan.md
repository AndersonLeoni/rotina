# Plano de implementação — Ritmo

## Objetivo

Aplicativo Android em português para acompanhar formação, check-ins esportivos, hábitos e consumo de conteúdo, preservando o histórico local. A carga semanal de formação permanece exatamente **7h50**: Espanhol 3h20, curso.dev 2h, Python/DIO 1h, Projeto prático 30 min e Liderança/arquitetura 1h. A agenda esportiva continua como referência da planilha; carga, intensidade e distribuição seguem a periodização atual e as orientações do treinador.

## Comportamento e navegação

A navegação inferior tem cinco destinos: **Check-in** (rotina de estudos), **Treinos** (registro esportivo), **Roadmap**, **Hábitos** e **Biblioteca**. A guia isolada Curso.dev é removida; o caminho antigo redireciona ao Roadmap. Espanhol, curso.dev e Python/DIO ficam centralizados no check-in semanal, com conclusão e notas por tarefa. A tela Treinos mantém os registros esportivos.

- **Check-in de estudos:** conservar seleção de semana/dia, agenda, IDs, tempos, conclusão e notas individuais. Manter três sessões de Espanhol de 60 min e revisão de 20 min; duas sessões curso.dev de 60 min; Python/DIO 60 min; Projeto prático 30 min; Liderança/arquitetura 60 min. Os títulos refletem a próxima etapa; a revisão curta não conclui capítulo.
- **Etapas informadas de Espanhol:** Minha próxima aula — sílaba tônica e acentuação; separação silábica; Módulo 03 — aula -1 introdução; saludos e presentaciones; biografia; família; rotina diária; aspectos físicos. Não criar fases posteriores até o usuário fornecê-las.
- **Etapas informadas de Python/DIO:** Ambiente de desenvolvimento; Configuração do ambiente; Primeiro programa. Não criar módulos posteriores.
- **Curso.dev:** usar somente os 11 itens visíveis na referência enviada, organizados por circuito/volta; manter os dois primeiros concluídos e sinalizar que a trilha oficial está em construção. Não inventar conteúdo futuro.
- **Roadmap:** mapa visual de trilhas com caminhos, checkpoints e estados concluído/atual/bloqueado. O progresso reflete os check-ins de estudo concluídos e recua quando um registro é desfeito. Sessões após as etapas informadas contam como prática contínua, sem criar capítulos. Abaixo do mapa ficam o Mapa de futuro e, apenas quando existirem registros, um arquivo recolhido e editável dos marcos antigos de Curso.dev.
- **Biblioteca:** cadastrar/editar livros, séries, filmes e podcasts, com tipo, título, criador/autor/apresentador opcional, datas, status, anotações e capa opcional. Migrar silenciosamente registros antigos para Livro, preservando datas, status, notas e URIs locais de capa. Conteúdos concluídos continuam gerando XP segundo o coeficiente atual.
- **Gamificação:** manter níveis, sequência, coeficientes e conquistas existentes. Acrescentar personagem vetorial original com aparência de aventureiro e evolução visual por faixa de nível; o mascote funciona em todas as plataformas e offline, sem depender de arte remota.
- **Hábitos:** manter sugestões, check-ins diários, histórico, sequência e dados atuais sem mudanças incompatíveis.

## Persistência e compatibilidade

Usar Expo Router, React Native, TypeScript, NativeWind, AsyncStorage e `ritmo.tracker.v1`. Preservar formato semanal, tarefas/notas, check-ins esportivos/revisão semanal, progresso antigo de curso.dev, hábitos, livros/capas e mapa de futuro. Acrescentar tipo de conteúdo ao formato atual de livros com migração default para Livro; não apagar dados. O progresso das novas trilhas é derivado das tarefas concluídas no histórico semanal, sem servidor, cadastro ou conexão.

## Estrutura principal

- `app/(tabs)/_layout.tsx`: cinco abas compactas e rota Curso.dev oculta.
- `app/(tabs)/index.tsx`: check-in semanal, notas e títulos ligados à próxima etapa.
- `app/(tabs)/check-in.tsx`: Treinos, mantendo os registros esportivos.
- `app/(tabs)/roadmap.tsx` e `components/course-roadmap.tsx`: seleção de cursos e mapa visual derivado da agenda.
- `components/legacy-course-history.tsx`: consulta/edição recolhida dos registros antigos somente quando há histórico salvo.
- `components/future-map.tsx`: metas futuras editáveis por área e horizonte.
- `app/(tabs)/leituras.tsx`: Biblioteca multimídia e persistência de capas.
- `components/gamification-card.tsx` e `components/ritmo-avatar.tsx`: níveis, conquistas e mascote vetorial evolutivo.
- `lib/study-plan.ts` e `lib/course-tracks.ts`: agenda semanal preservada e cálculo determinístico das trilhas.
- `lib/tracker-store.tsx`: chave e dados anteriores, com extensão compatível de tipos/migração.

## Direção de design

Manter a linguagem escura, esportiva e editorial já aprovada: azul-noite/grafite, acentos ciano e violeta, menta para conclusão e dourado para recompensa. Usar o mapa anexado como referência de percurso em circuitos, com caminho sinuoso, nós grandes, avanço luminoso e rótulos claros; priorizar leitura e toque em tela de celular, sem copiar elementos de marca do site. O personagem é um aventureiro original com silhueta própria e transformações comunicadas por aura e detalhes coloridos. Interações curtas e acessíveis; movimento reforça conclusão e respeita o estado salvo.

## Restrições

- Preservar identificadores/configuração Expo, registros e pontuação já gravados.
- Não publicar automaticamente; checkpoint é separado da publicação.
- Não executar build nativo Android no Sandbox. APK/AAB são iniciados pelo usuário no Dashboard; informar se não houve teste físico/build.
- Não presumir etapas de curso ou metas pessoais além do que o usuário informou e da referência visual.
