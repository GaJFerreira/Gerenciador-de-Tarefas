# 1. Especificação Conceitual e Requisitos

## 1.1. Visão geral

O Gerenciador de Tarefas é uma aplicação web para planejamento diário de
tarefas pessoais e profissionais. O objetivo do MVP é oferecer uma
experiência direta para registrar compromissos e afazeres, acompanhar o
que precisa ser feito em cada dia e preservar o histórico de conclusão,
atraso, adiamento e cancelamento.

O produto deixa de ser um gerenciador de rotinas e passa a ser um
planejador de tarefas pontuais, com foco em clareza, baixo atrito e
consulta por data.

## 1.2. Objetivos do MVP

-   Criar e administrar tarefas pontuais.
-   Organizar tarefas por dia.
-   Permitir agendamento por dia inteiro, período do dia ou horário
    específico.
-   Registrar conclusão, atraso, adiamento e cancelamento.
-   Permitir lembretes individuais por tarefa.
-   Sincronizar dados entre dispositivos por meio de uma conta.
-   Oferecer uma interface escura, responsiva e instalável.
-   Manter os dados isolados por usuário.

## 1.3. Fora do escopo do MVP

Os itens abaixo foram removidos do escopo atual, mesmo que apareçam nos
documentos originais:

-   Tarefas recorrentes ou periódicas.
-   Templates de rotina e cronograma mestre.
-   Âncoras diárias.
-   Geração automática de tarefas em horários programados.
-   Categorias, tags e classificação por tipo de atividade.
-   Duração estimada e time-blocking.
-   Gamificação, XP, moedas, atributos ou chefes.
-   Recursos comportamentais ou módulos de neurociência.
-   Integração com mapas, GPS ou pesquisa de estabelecimentos.
-   Aplicativos nativos Android ou iOS.
-   Login com Google ou outros provedores no primeiro lançamento.

Esses itens poderão ser avaliados em versões futuras, mas não devem ser
implementados como parte do MVP.

## 1.4. Usuários e contas

O sistema terá contas individuais. Cada usuário poderá acessar
exclusivamente suas próprias tarefas e configurações.

A autenticação será feita pelo Firebase Authentication, inicialmente
apenas com e-mail e senha. O cadastro e o login serão realizados no
frontend por meio do SDK oficial do Firebase. O backend validará o ID
Token do Firebase e identificará o usuário pelo UID.

### Funcionalidades de conta

-   Cadastro com e-mail e senha.
-   Login.
-   Logout.
-   Verificação de endereço de e-mail.
-   Recuperação e redefinição de senha.
-   Alteração de senha.
-   Alteração de e-mail, respeitando os fluxos de reautenticação
    exigidos pelo Firebase.
-   Persistência e restauração de sessão.
-   Exclusão de conta.

A lista acima descreve os recursos previstos dentro do fluxo padrão de
e-mail e senha do Firebase. O uso de provedores externos está fora do
MVP.

## 1.5. Modelo funcional de tarefa

Uma tarefa terá:

  ------------------------------------------------------------------------
  Campo                                  Obrigatório Descrição
  --------------------- ---------------------------- ---------------------
  Título                                         Sim Nome curto e
                                                     identificável da
                                                     tarefa

  Data                                           Sim Dia planejado para
                                                     execução

  Tipo de horário                                Sim Dia inteiro, período
                                                     do dia ou horário
                                                     específico

  Horário específico                     Condicional Obrigatório apenas
                                                     quando o tipo for
                                                     horário específico

  Período do dia                         Condicional Obrigatório apenas
                                                     quando o tipo for
                                                     período

  Local                                          Não Texto livre, sem
                                                     integração com mapas

  Observações                                    Não Texto complementar

  Lembrete                                       Não Data e hora do aviso,
                                                     independentes do
                                                     horário da tarefa
  ------------------------------------------------------------------------

### 1.5.1. Tipos de horário

-   **Dia inteiro:** tarefa sem horário específico.
-   **Período do dia:** manhã, tarde ou noite.
-   **Horário específico:** hora exata escolhida pelo usuário.

Intervalos confirmados:

  Período   Intervalo
  --------- -----------------
  Manhã     06:00 até 11:59
  Tarde     12:00 até 17:59
  Noite     18:00 até 23:59

A tarefa de dia inteiro não recebe um horário específico. A tarefa por
período usa o identificador do período, e não um horário digitado.

## 1.6. Tela principal e navegação

A tela principal será uma lista diária.

### Barra semanal

-   Uma barra horizontal no topo apresenta os dias da semana.
-   O usuário seleciona um dia diretamente nessa barra.
-   A barra acompanha a semana da data selecionada.
-   Ao selecionar uma data de outra semana no calendário, a barra passa
    a exibir a semana correspondente e destaca o dia escolhido.

### Calendário mensal

-   Um ícone abre um calendário mensal.
-   O usuário pode selecionar uma data específica.
-   A seleção atualiza o dia exibido na tela principal e a semana da
    barra horizontal.

### Lista diária

-   A tela exibe as tarefas da data selecionada.
-   As tarefas são organizadas por tipo de horário: dia inteiro, manhã,
    tarde, noite e horários específicos.
-   Tarefas com horário específico são ordenadas cronologicamente.
-   Tarefas de dia inteiro e tarefas por período aparecem em suas
    respectivas seções.
-   A lista não terá uma aba exclusiva para concluídas.
-   Tarefas concluídas, pendentes e atrasadas serão diferenciadas
    visualmente.
-   Tarefas canceladas permanecem vinculadas ao dia original e
    acessíveis no histórico, com apresentação visual discreta e sem
    serem tratadas como pendentes.

A convenção exata de início da semana (por exemplo, segunda-feira) ainda
deve ser confirmada na implementação.

## 1.7. Requisitos funcionais

  -----------------------------------------------------------------------
  ID                      Requisito               Descrição
  ----------------------- ----------------------- -----------------------
  RF01                    Cadastro                Permitir cadastro por
                                                  e-mail e senha via
                                                  Firebase Authentication

  RF02                    Login                   Permitir autenticação
                                                  por e-mail e senha

  RF03                    Recuperação de acesso   Permitir redefinição de
                                                  senha por e-mail

  RF04                    Sessão                  Restaurar e encerrar a
                                                  sessão autenticada

  RF05                    Criar tarefa            Criar tarefa com
                                                  título, data e tipo de
                                                  horário

  RF06                    Campos opcionais        Permitir local,
                                                  observações e lembrete
                                                  opcionais

  RF07                    Validar data de criação Não permitir criar
                                                  tarefa com data
                                                  anterior ao dia atual

  RF08                    Listar tarefas          Listar tarefas da data
                                                  selecionada, separadas
                                                  por dia e organizadas
                                                  por horário

  RF09                    Navegar por semana      Permitir selecionar
                                                  dias na barra
                                                  horizontal e acompanhar
                                                  a semana selecionada

  RF10                    Selecionar data         Permitir escolher uma
                                                  data pelo calendário
                                                  mensal

  RF11                    Concluir tarefa         Registrar conclusão e
                                                  data/hora real da
                                                  conclusão

  RF12                    Desfazer conclusão      Retornar uma tarefa
                                                  concluída ao estado
                                                  pendente

  RF13                    Identificar atraso      Identificar tarefas
                                                  pendentes cujo prazo já
                                                  passou, conforme as
                                                  regras de horário

  RF14                    Adiar tarefa            Permitir escolher uma
                                                  nova data e,
                                                  opcionalmente, um novo
                                                  horário

  RF15                    Histórico de adiamento  Preservar a data e o
                                                  horário anteriores de
                                                  cada adiamento

  RF16                    Editar tarefa           Permitir editar
                                                  qualquer tarefa que não
                                                  esteja concluída

  RF17                    Corrigir tarefa         Permitir corrigir
                          concluída               observações ou dados
                                                  que não alterem a
                                                  data/horário planejados

  RF18                    Cancelar tarefa         Permitir cancelar
                                                  tarefa não concluída e
                                                  preservar o registro no
                                                  dia original

  RF19                    Excluir tarefa          Permitir exclusão
                                                  permanente de tarefa
                                                  pendente mediante
                                                  confirmação

  RF20                    Notificações push       Enviar lembrete ao
                                                  dispositivo quando
                                                  houver permissão e
                                                  suporte

  RF21                    Toasts                  Exibir aviso visual
                                                  dentro da aplicação
                                                  quando ela estiver
                                                  aberta

  RF22                    Conta individual        Restringir tarefas e
                                                  dados ao usuário
                                                  autenticado

  RF23                    Sincronização           Disponibilizar os
                                                  mesmos dados ao usuário
                                                  em diferentes
                                                  dispositivos

  RF24                    PWA                     Permitir instalação da
                                                  aplicação em
                                                  dispositivos
                                                  compatíveis
  -----------------------------------------------------------------------

## 1.8. Requisitos não funcionais

### Segurança

-   Todas as operações de dados devem exigir autenticação.
-   O backend deve validar tokens Firebase.
-   O proprietário da tarefa deve ser derivado da identidade autenticada
    no backend.
-   Consultas, alterações e exclusões devem sempre filtrar pelo usuário
    autenticado.
-   Segredos, chaves privadas e credenciais não podem ser versionados no
    Git.
-   O banco de dados não deve ficar publicamente acessível.

### Disponibilidade e persistência

-   O PostgreSQL deve utilizar volume persistente.
-   Reiniciar contêineres não pode apagar os dados.
-   A estratégia de backup do banco deve ser definida antes de uso com
    dados reais.

### Usabilidade

-   Interface responsiva para desktop, tablet e celular.
-   Tema escuro como padrão.
-   Feedback visual claro para ações e erros.
-   Navegação por datas simples e previsível.

### Manutenibilidade

-   Frontend e backend desacoplados.
-   API REST com contratos explícitos.
-   Banco de dados versionado por migrations do Entity Framework Core.
-   Código organizado por responsabilidades.

## 1.9. Critérios de aceite do MVP

O MVP estará funcionalmente aceito quando:

1.  Um usuário puder criar conta e entrar com e-mail e senha.
2.  Um usuário autenticado puder criar uma tarefa com os campos
    obrigatórios.
3.  O sistema rejeitar criação com data passada.
4.  O usuário puder selecionar dia pela barra semanal ou calendário.
5.  A barra semanal acompanhar a semana da data escolhida.
6.  As tarefas forem exibidas no dia correto e na ordem adequada.
7.  O sistema identificar atraso conforme o tipo de horário.
8.  O usuário puder concluir, desfazer conclusão, adiar, editar,
    cancelar e excluir conforme as regras.
9.  O adiamento preservar o histórico do agendamento anterior.
10. Lembretes puderem ser agendados e entregues por push quando houver
    permissão e suporte.
11. Toasts forem exibidos quando a aplicação estiver aberta.
12. Os dados forem isolados por conta e sincronizados entre
    dispositivos.
13. A aplicação puder ser instalada como PWA em navegadores compatíveis.
