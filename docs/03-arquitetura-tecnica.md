# 3. Stack Técnica e Arquitetura

## 3.1. Visão geral

A solução utiliza arquitetura desacoplada: uma Single Page Application
(SPA) em React consome uma API REST em ASP.NET Core. O Firebase é
responsável pela autenticação e hospedagem do frontend; o backend e o
banco de dados são executados no servidor Linux pessoal, em contêineres
Docker.

``` text
┌───────────────────────────────────────────────────────┐
│                   Navegador / PWA                     │
│                                                       │
│  React + Vite + TypeScript + Tailwind CSS              │
│  Firebase Client SDK                                  │
└───────────────────────┬───────────────────────────────┘
                        │ HTTPS + Firebase ID Token
                        ▼
              ┌─────────────────────┐
              │   Firebase Hosting  │
              │   SPA estática      │
              └─────────────────────┘

                        API HTTPS
                           │
                           ▼
                ┌─────────────────────┐
                │ Cloudflare Tunnel   │
                │ Entrada HTTPS       │
                └──────────┬──────────┘
                           │
                           ▼
┌──────────────────────────────────────────────────────────┐
│               Servidor Linux pessoal                     │
│                                                          │
│  ┌──────────────────────┐                                │
│  │ ASP.NET Core Web API │                                │
│  │ Docker               │                                │
│  └──────────┬───────────┘                                │
│             │                                            │
│             ▼                                            │
│  ┌──────────────────────┐     ┌────────────────────────┐ │
│  │ PostgreSQL 16+       │     │ Worker de lembretes    │ │
│  │ Docker + volume      │     │ BackgroundService      │ │
│  └──────────────────────┘     └────────────────────────┘ │
│                                                          │
│  Tailscale: administração privada / SSH                  │
└──────────────────────────────────────────────────────────┘
```

O desenho do worker representa a necessidade de processar lembretes em
segundo plano. Não haverá motor de geração de rotinas recorrentes.

## 3.2. Tecnologias aprovadas

### Frontend

  Tecnologia             Responsabilidade
  ---------------------- ----------------------------------------------
  React                  Componentes e estado da interface
  Vite                   Servidor de desenvolvimento e build
  TypeScript             Tipagem estática
  Tailwind CSS           Estilização e responsividade
  Firebase Client SDK    Autenticação e obtenção de ID Tokens
  Firebase Hosting       Hospedagem da SPA
  PWA / Service Worker   Instalação e suporte a recursos do navegador

Bibliotecas auxiliares possíveis: - React Router para navegação. - Axios
ou `fetch` para HTTP. - TanStack Query/React Query para cache e
revalidação. - Lucide React para ícones. - Shadcn/ui para componentes
acessíveis e customizáveis.

Essas bibliotecas auxiliares não foram todas aprovadas individualmente.
Devem ser selecionadas durante a implementação sem alterar as decisões
funcionais.

### Backend

  -----------------------------------------------------------------------
  Tecnologia                          Responsabilidade
  ----------------------------------- -----------------------------------
  C#                                  Linguagem

  .NET LTS                            Runtime e plataforma

  ASP.NET Core Web API                API REST

  Entity Framework Core               ORM e migrations

  Npgsql                              Provedor PostgreSQL para EF Core

  Firebase Admin SDK / validação      Integração administrativa e
  compatível                          validação de identidade Firebase

  BackgroundService                   Processamento de lembretes
                                      agendados
  -----------------------------------------------------------------------

A documentação original citava .NET 8/9. Para o projeto, a decisão é
manter C#/.NET; a versão exata deve ser escolhida na implementação,
priorizando uma versão LTS suportada naquele momento.

### Banco de dados

-   PostgreSQL 16 ou superior.
-   Executado em Docker.
-   Volume persistente.
-   Acesso interno pela rede Docker.
-   Migrations controladas pelo Entity Framework Core.

### Infraestrutura

  -----------------------------------------------------------------------
  Componente              Tecnologia              Uso
  ----------------------- ----------------------- -----------------------
  Frontend                Firebase Hosting        Distribuição da SPA

  Autenticação            Firebase Authentication Cadastro, login e
                                                  sessão

  API                     Servidor Linux próprio  Execução do backend

  Banco                   PostgreSQL em Docker    Persistência

  Entrada HTTPS           Cloudflare Tunnel       Exposição da API sem
                                                  abrir porta pública no
                                                  roteador

  Administração           Tailscale               VPN para acesso
                                                  administrativo

  Deploy                  GitHub Actions          Build, testes e
                                                  implantação

  Registro de imagens     GitHub Container        Distribuição da imagem
                          Registry (GHCR)         Docker do backend
  -----------------------------------------------------------------------

## 3.3. Separação de responsabilidades

### Frontend

-   Renderizar a interface.
-   Controlar modal de criação/edição.
-   Permitir navegação por datas.
-   Realizar validações de experiência do usuário.
-   Obter ID Token do Firebase.
-   Enviar token no cabeçalho `Authorization`.
-   Apresentar estados de carregamento, erro, sucesso e toast.
-   Registrar o dispositivo para push, quando habilitado.

O frontend não é autoridade para permissões, propriedade dos dados ou
regras críticas de negócio.

### Backend

-   Validar autenticação.
-   Identificar o usuário autenticado.
-   Aplicar autorização por proprietário.
-   Validar dados e regras de negócio.
-   Criar, editar, concluir, adiar, cancelar e excluir tarefas.
-   Calcular ou fornecer indicadores de atraso.
-   Persistir histórico de adiamentos.
-   Gerenciar agendamentos de lembretes.
-   Entregar notificações push por meio do provedor escolhido.

### PostgreSQL

-   Persistir contas internas vinculadas ao Firebase UID.
-   Persistir tarefas.
-   Persistir histórico de adiamentos.
-   Persistir tokens/subscrições de push.
-   Persistir fila e histórico de notificações.

## 3.4. Autenticação Firebase + API .NET

### Fluxo

1.  O usuário se cadastra ou entra no frontend usando Firebase
    Authentication com e-mail e senha.
2.  O Firebase autentica a identidade e disponibiliza um ID Token.
3.  O frontend envia o token em cada chamada protegida:

``` http
Authorization: Bearer <FIREBASE_ID_TOKEN>
```

4.  O backend valida o token, incluindo assinatura, emissor, audiência,
    validade e projeto Firebase esperado.
5.  O backend extrai o UID do Firebase.
6.  O backend localiza ou provisiona o registro interno em `usuarios`.
7.  A operação utiliza o ID interno do usuário autenticado.

O backend não deve confiar em um `usuario_id` enviado pelo frontend para
determinar propriedade. Se o contrato receber tal campo, ele deve ser
ignorado ou rejeitado.

### Conta interna

O Firebase mantém credenciais e identidade. A tabela `usuarios` mantém o
vínculo local necessário para relacionar tarefas e configurações ao
Firebase UID.

Não armazenar senha do Firebase no PostgreSQL.

### Autorização por recurso

Todas as consultas devem aplicar escopo de usuário, por exemplo:

``` csharp
var tarefa = await db.Tarefas
    .Where(t => t.Id == tarefaId && t.UsuarioId == usuarioIdAutenticado)
    .FirstOrDefaultAsync();
```

Uma tarefa de outro usuário deve retornar resposta que não revele sua
existência.

## 3.5. Notificações push

### Necessidade funcional

O lembrete deve poder chegar ao dispositivo mesmo quando a página não
estiver aberta, dentro do suporte e das permissões do navegador e do
sistema operacional.

### Componentes

-   Service worker no frontend/PWA.
-   Permissão de notificações concedida pelo usuário.
-   Registro do dispositivo/token de push.
-   Persistência do token no backend.
-   Worker .NET para localizar lembretes devidos.
-   Integração com o serviço de push selecionado.

### Proposta

Avaliar Firebase Cloud Messaging (FCM) para Web Push, dado o uso do
ecossistema Firebase. O backend poderá usar credenciais de serviço para
enviar notificações; segredos devem permanecer no servidor, nunca no
bundle do frontend.

A seleção final do provedor e o formato exato do token/subscription
ainda precisam ser confirmados.

### Worker de lembretes

Um `BackgroundService` pode executar periodicamente: 1. Buscar
notificações pendentes cuja data/hora de disparo já chegou. 2. Verificar
se a tarefa ainda existe e está pendente. 3. Verificar se o lembrete não
foi cancelado ou substituído. 4. Enviar a notificação aos dispositivos
registrados. 5. Registrar sucesso ou falha. 6. Aplicar política de novas
tentativas para falhas transitórias.

Esse worker é exclusivamente para lembretes; não cria tarefas diárias
nem instancia rotinas.

### Toast

Quando o usuário estiver com a aplicação aberta, a interface deverá
apresentar toast correspondente. O push pode também ser recebido pelo
navegador; evitar duplicidade de avisos na mesma sessão é uma decisão de
implementação.

## 3.6. PWA

A aplicação será uma Progressive Web App.

Capacidades esperadas: - Manifest com nome, ícones, cores e modo de
exibição. - Service worker. - Instalação em navegadores compatíveis. -
Ícone próprio. - Abertura em janela independente. - Base técnica para
notificações push.

Não foi definido modo offline completo. A primeira versão deve tratar a
API como fonte de verdade e informar indisponibilidade de conexão, em
vez de prometer sincronização offline.

## 3.7. Segurança e configuração

-   Usar HTTPS na comunicação pública.
-   Não publicar PostgreSQL diretamente na internet.
-   Restringir a porta do banco à rede Docker ou rede administrativa.
-   Guardar credenciais e chaves em variáveis de ambiente/secret manager
    apropriado.
-   Não versionar arquivos de service account.
-   Restringir CORS aos domínios do frontend.
-   Aplicar rate limiting nos endpoints sensíveis quando necessário.
-   Registrar logs sem tokens, senhas ou conteúdo sensível
    desnecessário.
-   Aplicar validação de entrada no backend.
-   Usar migrations revisadas para alterações do banco.
-   Definir backups automatizados e testar restauração antes da
    produção.

## 3.8. Docker Compose

Serviços previstos: - `postgres`: banco PostgreSQL. - `api`: aplicação
ASP.NET Core. - `cloudflared`: túnel para expor a API. - Opcionalmente,
o worker pode executar dentro da API via `BackgroundService`; não é
necessário contêiner separado no primeiro desenho.

O PostgreSQL deve usar volume nomeado. Senhas de produção não podem
ficar fixas no `docker-compose.yml`.

## 3.9. CI/CD

### Frontend

1.  Gatilho em alterações na pasta `frontend/`.
2.  Instalar dependências com `npm ci`.
3.  Executar lint e testes disponíveis.
4.  Gerar build com `npm run build`.
5.  Publicar no Firebase Hosting usando secrets do GitHub Actions.

### Backend

1.  Gatilho em alterações na pasta `backend/`.
2.  Restaurar dependências.
3.  Executar `dotnet test`.
4.  Construir imagem Docker.
5.  Publicar imagem no GHCR.
6.  Conectar ao servidor por canal administrativo seguro.
7.  Executar `docker compose pull` e `docker compose up -d`.

A automação remota deve usar credenciais protegidas e não expor chaves
privadas no repositório.

## 3.10. Observabilidade e operação

Recomendações para implementação: - Logs estruturados no backend. -
Health check da API. - Health check do PostgreSQL. - Monitoramento de
falhas no worker de notificações. - Registro de tentativas de envio de
push. - Política de rotação e retenção de logs. - Backup periódico do
PostgreSQL. - Teste de restauração de backup.

Esses itens são recomendações operacionais para tornar a implantação
sustentável; não alteram os requisitos funcionais.
