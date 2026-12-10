# 7. Registro de Decisões e Pendências

## 7.1. Decisões confirmadas

  -----------------------------------------------------------------------
  Área                                Decisão
  ----------------------------------- -----------------------------------
  Conceito do produto                 Planejador diário de tarefas
                                      pontuais

  Recorrência                         Fora do MVP

  Templates de rotina                 Fora do MVP

  Categorias                          Fora do MVP

  Título                              Obrigatório

  Data                                Obrigatória

  Data passada na criação             Não permitida

  Horário                             Opcional

  Tipos de horário                    Dia inteiro, período ou horário
                                      específico

  Períodos                            Manhã 06:00--11:59; tarde
                                      12:00--17:59; noite 18:00--23:59

  Local                               Opcional, texto livre

  Observações                         Opcionais

  Lista                               Uma lista diária, sem aba exclusiva
                                      de concluídas

  Navegação                           Barra horizontal semanal e
                                      calendário mensal

  Mudança de semana                   Barra acompanha a semana da data
                                      selecionada

  Atraso horário específico           Cinco minutos após o horário
                                      planejado

  Atraso dia inteiro                  Início do dia seguinte

  Atraso por período                  Início do dia seguinte

  Tarefa atrasada                     Permanece no dia planejado até
                                      concluir ou adiar

  Conclusão tardia                    Mantém data planejada original e
                                      registra momento real

  Adiamento                           Nova data e horário opcional;
                                      aparece no novo dia

  Histórico de adiamento              Deve preservar agendamento anterior

  Edição                              Permitida em tarefas não concluídas

  Tarefa concluída                    Pode receber correções que não
                                      alterem data/horário

  Alterar agendamento concluído       Exige desfazer conclusão primeiro

  Cancelamento                        Permanece no dia original e no
                                      histórico

  Exclusão                            Permanente, com confirmação, apenas
                                      após tarefa estar pendente

  Notificação                         Lembrete opcional por tarefa

  Horário do lembrete                 Independente do horário da tarefa

  Push                                Notificação no dispositivo, com
                                      permissão

  App aberta                          Exibir toast

  Contas                              Conta individual por usuário

  Autenticação                        Firebase Authentication

  Método inicial                      E-mail e senha

  Frontend                            React + Vite + TypeScript +
                                      Tailwind

  Hospedagem frontend                 Firebase Hosting

  Backend                             C# + ASP.NET Core Web API

  ORM                                 Entity Framework Core

  Banco                               PostgreSQL 16+

  Infraestrutura                      Servidor Linux próprio com Docker

  Responsividade                      Desktop prioritário, com adaptação
                                      para tablet e celular

  PWA                                 Incluir no MVP

  Visual                              Tema escuro, cinza quase preto,
                                      transparência sutil

  Cantos                              Pouco arredondados

  Interação                           Hover, clique, seleção e transições

  Estilo                              Limpo, mas não excessivamente
                                      minimalista

  Cor de destaque                     Azul
  -----------------------------------------------------------------------

## 7.2. Decisões técnicas herdadas dos documentos originais e mantidas

-   Arquitetura SPA + API REST desacoplada.
-   Firebase Authentication para identidade.
-   Backend .NET em Docker.
-   PostgreSQL em Docker.
-   Firebase Hosting.
-   Cloudflare Tunnel para entrada HTTPS.
-   Tailscale para administração privada.
-   GitHub Actions para CI/CD.
-   GitHub Container Registry como opção de distribuição da imagem do
    backend.

## 7.3. Elementos dos documentos antigos removidos

Não reutilizar do modelo anterior: - `categorias`. -
`templates_rotina`. - `recorrencias`. - `tipo_recorrencia_enum`. -
`condicao_termino_enum`. - `tom_notificacao_enum`. -
`modo_notificacao_enum` com modo silencioso como preferência global. -
`RotinaBackgroundService` de geração à meia-noite. -
`TemplatesRotinaController`. - `CategoriasController`. - Páginas de
templates. - Login Google. - Campos de duração estimada e time-blocking.

O worker de notificações continua necessário, mas sua função é enviar
lembretes de tarefas pontuais, não criar tarefas recorrentes.

## 7.4. Pendências que precisam ser fechadas

As decisões abaixo não foram explicitamente respondidas. A documentação
propõe caminhos, mas não os trata como decisões aprovadas.

  -----------------------------------------------------------------------
  ID                      Ponto pendente          Proposta técnica
                                                  inicial
  ----------------------- ----------------------- -----------------------
  P01                     Versão exata do .NET    Utilizar versão LTS
                                                  suportada no início da
                                                  implementação

  P02                     Biblioteca de           Avaliar Shadcn/ui, sem
                          componentes             tratar como obrigatório

  P03                     Cliente HTTP/cache      Escolher Axios ou fetch
                                                  e TanStack Query, se
                                                  necessário

  P04                     Provedor de push        Avaliar Firebase Cloud
                                                  Messaging para Web Push

  P05                     Fuso horário            Persistir instantes em
                                                  UTC e definir fuso de
                                                  apresentação por
                                                  usuário/instalação

  P06                     Início da semana        Definir se a barra
                                                  começa na segunda-feira

  P07                     Edição de data passada  Definir se tarefa
                                                  pendente pode ser
                                                  editada para data
                                                  passada

  P08                     Data de adiamento       Recomenda-se bloquear
                                                  nova data passada;
                                                  confirmar regra

  P09                     Lembrete após adiamento Definir se o lembrete
                                                  anterior é removido e
                                                  se o usuário precisa
                                                  configurar outro

  P10                     Lembrete ao desfazer    Definir se um lembrete
                          conclusão               antigo é reativado,
                                                  recalculado ou
                                                  permanece cancelado

  P11                     Múltiplos lembretes     MVP proposto com um
                                                  lembrete por tarefa

  P12                     Histórico de conclusão  Definir se eventos de
                                                  concluir/desfazer devem
                                                  ser auditados
                                                  permanentemente

  P13                     Exclusão de canceladas  Comportamento atual
                                                  preserva canceladas;
                                                  não foi definido fluxo
                                                  futuro para exclusão
                                                  administrativa

  P14                     Atualização do atraso   Definir mecanismo de
                          em tela                 atualização enquanto a
                                                  aplicação permanece
                                                  aberta

  P15                     Perfil do usuário       Definir se nome de
                                                  exibição será
                                                  solicitado no cadastro

  P16                     Offline                 Sem edição offline
                                                  confirmada no MVP

  P17                     Backup                  Definir frequência,
                                                  retenção e destino
                                                  externo dos backups do
                                                  PostgreSQL

  P18                     Identificador da tarefa Escolher UUID ou BIGINT
                                                  antes da primeira
                                                  migration
  -----------------------------------------------------------------------

## 7.5. Observações sobre ambiguidades

### Tarefas canceladas

Foi definido que canceladas permanecem na data original, fora das
pendências e acessíveis no histórico. Também foi definida uma lista
diária única, com diferenciação visual de estados. A implementação deve
manter a tarefa consultável no contexto do dia sem apresentá-la como
pendente.

### Tarefa não concluída

"Não concluída" não precisa ser um estado separado: enquanto não for
concluída, adiada ou cancelada, permanece `PENDENTE`. Se o prazo passar,
recebe indicador calculado de atraso.

### Tarefa concluída com atraso

O estado persistido continua sendo `CONCLUIDA`. A informação de atraso
na conclusão é calculada comparando `concluida_em` com o limite do
agendamento.

### Adiamento

O adiamento altera o agendamento atual e grava o anterior no histórico.
Isso permite que a tarefa apareça na nova data sem perder a informação
de onde foi movida.

### Push e toast

Push depende de permissão, navegador, dispositivo e conectividade. Toast
é um aviso da interface quando a aplicação está aberta. A aplicação não
deve prometer entrega garantida quando o sistema operacional ou
navegador não permitir.

## 7.6. Ordem recomendada de implementação

1.  Configurar repositório e ambiente.
2.  Criar projeto Firebase e configurar Authentication por e-mail/senha.
3.  Criar API .NET e validação de ID Token Firebase.
4.  Criar PostgreSQL e migrations iniciais.
5.  Implementar CRUD de tarefas e isolamento por usuário.
6.  Implementar tipos de horário e cálculo de atraso.
7.  Implementar conclusão, desfazer, adiamento, cancelamento e exclusão.
8.  Implementar tela diária, navegação semanal e calendário mensal.
9.  Implementar modal de criação/edição e identidade visual.
10. Implementar PWA.
11. Implementar registro de dispositivos e push.
12. Implementar worker de lembretes e toasts.
13. Configurar Docker, Cloudflare Tunnel e Tailscale.
14. Configurar CI/CD.
15. Testar fluxos completos, permissões e isolamento entre usuários.
16. Configurar backups e observabilidade antes da utilização contínua.
