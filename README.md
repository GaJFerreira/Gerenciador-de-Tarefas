# Gerenciador de Tarefas --- Documentação do MVP

**Status:** especificação consolidada a partir das decisões de produto\
**Versão documental:** 1.0\
**Idioma:** Português (Brasil)

## 1. Objetivo deste conjunto

Este conjunto documenta o MVP do Gerenciador de Tarefas: visão do
produto, requisitos funcionais, regras de negócio, arquitetura,
autenticação, notificações, modelo de dados, API e organização do
repositório.

A documentação substitui conceitualmente os documentos iniciais que
descreviam rotinas recorrentes, templates de rotina e categorias. Esses
recursos não fazem parte do MVP atual.

## 2. Documentos

  ------------------------------------------------------------------------
  Arquivo                              Conteúdo
  ------------------------------------ -----------------------------------
  `01-requisitos-e-escopo.md`          Visão do produto, escopo,
                                       requisitos funcionais e não
                                       funcionais

  `02-regras-de-negocio-e-fluxos.md`   Regras detalhadas de tarefas,
                                       horários, atrasos, adiamentos e
                                       notificações

  `03-arquitetura-tecnica.md`          Stack, arquitetura, autenticação,
                                       infraestrutura, PWA e CI/CD

  `04-modelo-de-dados.md`              Entidades, relacionamentos,
                                       dicionário de dados e SQL inicial
                                       proposto

  `05-api-rest.md`                     Convenções e proposta de endpoints
                                       REST

  `06-estrutura-do-repositorio.md`     Monorepo, pastas, arquivos,
                                       configuração e execução

  `07-decisoes-e-pendencias.md`        Registro de decisões e pontos que
                                       ainda precisam de definição
  ------------------------------------------------------------------------

## 3. Resumo executivo

O produto será um planejador diário de tarefas, com experiência
semelhante a um organizador pessoal de lembretes. O usuário cria tarefas
pontuais, define uma data obrigatória e pode escolher dia inteiro,
período do dia ou horário específico. Pode adicionar local, observações
e lembrete opcional.

A tela principal mostra as tarefas do dia selecionado. Uma barra
horizontal permite navegar pelos dias da semana e acompanha
automaticamente a semana quando outra data é selecionada. Um ícone abre
um calendário mensal para selecionar uma data específica.

A interface será uma aplicação web responsiva e instalável como PWA. O
tema padrão será escuro, com fundo cinza quase preto, superfícies com
transparência sutil, azul como cor de destaque, cantos pouco
arredondados e efeitos de interação em hover, clique e seleção.

## 4. Stack aprovada

  -----------------------------------------------------------------------
  Camada                              Tecnologia
  ----------------------------------- -----------------------------------
  Frontend                            React + Vite + TypeScript +
                                      Tailwind CSS

  Hospedagem frontend                 Firebase Hosting

  Autenticação                        Firebase Authentication

  Backend                             C# + ASP.NET Core Web API

  ORM                                 Entity Framework Core

  Banco de dados                      PostgreSQL 16+

  Execução do backend e banco         Docker / Docker Compose em servidor
                                      Linux próprio

  Exposição pública da API            Cloudflare Tunnel

  Administração do servidor           Tailscale e SSH

  CI/CD                               GitHub Actions

  Aplicação instalável                PWA
  -----------------------------------------------------------------------

A escolha de Shadcn/ui, Axios, TanStack Query/React Query e biblioteca
de componentes específica permanece como decisão de implementação, não
como requisito confirmado.

## 5. Princípios de implementação

1.  Cada tarefa pertence a exatamente um usuário.
2.  O backend é a autoridade para regras de negócio e acesso aos dados.
3.  O Firebase autentica o usuário; a API valida o token recebido em
    cada requisição protegida.
4.  O frontend nunca define o usuário proprietário por meio de um
    `userId` confiado vindo do cliente.
5.  Datas planejadas e momentos reais de conclusão são informações
    distintas.
6.  Atraso é calculado a partir da data e do tipo de horário da tarefa;
    não exige mover a tarefa.
7.  Adiamento altera o agendamento atual e registra o agendamento
    anterior no histórico.
8.  Conclusão e cancelamento preservam o registro da tarefa.
9.  Exclusão permanente é uma ação explícita, confirmada pelo usuário.
10. Rotinas recorrentes, templates e categorias ficam fora do MVP.

## 6. Convenções documentais

-   **Decisão confirmada:** foi explicitamente aprovada durante a
    definição do produto.
-   **Proposta técnica:** detalhamento necessário para implementar uma
    decisão, mas que ainda pode ser revisado.
-   **Pendente:** comportamento ou detalhe que não foi definido e
    precisa ser decidido antes da implementação correspondente.

Consulte `07-decisoes-e-pendencias.md` antes de tratar uma proposta
técnica como decisão final.
