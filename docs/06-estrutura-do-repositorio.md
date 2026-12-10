# 6. Estruturação do Repositório

## 6.1. Estratégia

O projeto será organizado em um monorepo simplificado, mantendo
frontend, backend, infraestrutura e documentação no mesmo repositório
Git.

Nome de diretório sugerido:

``` text
gerenciador-tarefas/
```

## 6.2. Árvore proposta

``` text
gerenciador-tarefas/
├── .github/
│   └── workflows/
│       ├── frontend-deploy.yml
│       └── backend-deploy.yml
│
├── docs/
│   ├── README.md
│   ├── 01-requisitos-e-escopo.md
│   ├── 02-regras-de-negocio-e-fluxos.md
│   ├── 03-arquitetura-tecnica.md
│   ├── 04-modelo-de-dados.md
│   ├── 05-api-rest.md
│   ├── 06-estrutura-do-repositorio.md
│   └── 07-decisoes-e-pendencias.md
│
├── backend/
│   ├── src/
│   │   └── GerenciadorTarefas.Api/
│   │       ├── Controllers/
│   │       ├── Domain/
│   │       │   ├── Entities/
│   │       │   ├── Enums/
│   │       │   └── Services/
│   │       ├── Application/
│   │       │   ├── DTOs/
│   │       │   ├── Interfaces/
│   │       │   └── UseCases/
│   │       ├── Infrastructure/
│   │       │   ├── Data/
│   │       │   ├── Authentication/
│   │       │   ├── Notifications/
│   │       │   └── BackgroundJobs/
│   │       ├── Properties/
│   │       ├── appsettings.json
│   │       ├── Program.cs
│   │       └── GerenciadorTarefas.Api.csproj
│   ├── tests/
│   │   └── GerenciadorTarefas.Tests/
│   └── Dockerfile
│
├── frontend/
│   ├── public/
│   │   ├── manifest.webmanifest
│   │   ├── icons/
│   │   └── service-worker.js
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   │   ├── ui/
│   │   │   ├── layout/
│   │   │   ├── calendar/
│   │   │   ├── tasks/
│   │   │   └── notifications/
│   │   ├── contexts/
│   │   ├── hooks/
│   │   ├── pages/
│   │   ├── services/
│   │   │   ├── api.ts
│   │   │   ├── firebase.ts
│   │   │   └── notifications.ts
│   │   ├── types/
│   │   ├── utils/
│   │   ├── App.tsx
│   │   ├── main.tsx
│   │   └── index.css
│   ├── index.html
│   ├── package.json
│   ├── tsconfig.json
│   └── vite.config.ts
│
├── infra/
│   ├── docker-compose.yml
│   ├── cloudflared/
│   │   └── config.yml.example
│   └── README.md
│
├── .env.example
├── .gitignore
└── README.md
```

A estrutura é uma proposta de organização. Os nomes podem ser adaptados,
mas as separações de responsabilidade devem ser mantidas.

## 6.3. Backend

### `Controllers/`

Recebem requisições HTTP, validam o contrato e encaminham operações para
a camada de aplicação.

Controladores previstos: - `TasksController` - `PushDevicesController` -
`MeController`

Não criar controladores de categorias, recorrências ou templates de
rotina no MVP.

### `Domain/Entities/`

Entidades principais: - `Usuario` - `Tarefa` - `HistoricoAdiamento` -
`DispositivoPush` - `Notificacao` - `HistoricoEventoTarefa` (se a
auditoria for adotada)

### `Domain/Enums/`

-   `StatusTarefa`
-   `TipoHorario`
-   `PeriodoDia`
-   `StatusNotificacao`

### `Application/`

-   DTOs de entrada e saída.
-   Interfaces de repositório/serviços, se adotadas.
-   Casos de uso de criação, edição, conclusão, adiamento, cancelamento
    e exclusão.
-   Validação de regras de negócio.

### `Infrastructure/Data/`

-   `AppDbContext`.
-   Configurações Entity Framework das entidades.
-   Migrations.
-   Configuração do provedor Npgsql.

### `Infrastructure/Authentication/`

-   Validação do Firebase ID Token.
-   Resolução do usuário autenticado.
-   Configuração de autorização.

### `Infrastructure/Notifications/`

-   Abstração do provedor push.
-   Integração FCM/Web Push após escolha.
-   Formatação de payloads.

### `Infrastructure/BackgroundJobs/`

-   Worker de processamento de lembretes.
-   Não deve existir worker de geração diária de tarefas recorrentes.

## 6.4. Frontend

### `components/layout/`

-   Cabeçalho.
-   Barra de navegação semanal.
-   Estrutura responsiva.
-   Navegação compacta para telas menores.

### `components/calendar/`

-   Seletor semanal.
-   Calendário mensal.
-   Estado de data selecionada.

### `components/tasks/`

-   Lista diária.
-   Item/cartão de tarefa.
-   Modal de criação/edição.
-   Ações de concluir, desfazer, adiar, cancelar e excluir.
-   Indicadores visuais de estado.

### `components/notifications/`

-   Toasts.
-   Controles de permissão.
-   Estado de registro do dispositivo para push.

### `contexts/`

-   Contexto de autenticação Firebase.
-   Outros contextos globais somente se necessários.

### `services/`

-   Cliente HTTP com token Firebase.
-   Inicialização Firebase.
-   Registro de notificações e service worker.

## 6.5. `.gitignore`

Regras mínimas:

``` gitignore
# Node / Vite
frontend/node_modules/
frontend/dist/
frontend/.env
frontend/.env.*
!frontend/.env.example

# .NET
**/bin/
**/obj/
*.user
*.suo

# Segredos
**/firebase-key.json
**/*service-account*.json
**/*private-key*
.env
.env.*
!.env.example

# IDE / sistema
.vscode/
.idea/
.DS_Store
Thumbs.db

# Logs
*.log
```

Nunca versionar chaves privadas Firebase, tokens de push, senhas do
PostgreSQL ou secrets de deploy.

## 6.6. Variáveis de ambiente

### Frontend (`frontend/.env.local`)

Exemplo ilustrativo:

``` env
VITE_FIREBASE_API_KEY=
VITE_FIREBASE_AUTH_DOMAIN=
VITE_FIREBASE_PROJECT_ID=
VITE_FIREBASE_MESSAGING_SENDER_ID=
VITE_FIREBASE_APP_ID=
VITE_API_URL=http://localhost:5000/api/v1
```

Variáveis `VITE_` são incorporadas ao bundle e não devem conter
segredos. A configuração pública do Firebase Client não substitui regras
de segurança do backend.

### Backend

``` env
ASPNETCORE_ENVIRONMENT=Development
ConnectionStrings__DefaultConnection=
Firebase__ProjectId=
Firebase__ServiceAccountPath=
Notifications__Provider=
```

Os nomes finais dependem da implementação. Em produção, injetar secrets
de forma segura.

## 6.7. Inicialização do projeto

### Criar repositório

``` bash
mkdir gerenciador-tarefas
cd gerenciador-tarefas
git init
```

### Frontend

``` bash
npm create vite@latest frontend -- --template react-ts
cd frontend
npm install
npm install tailwindcss
```

A configuração do Tailwind depende da versão selecionada. Seguir o guia
da versão instalada, sem copiar configuração de uma versão incompatível.

### Backend

A partir da raiz:

``` bash
dotnet new webapi -o backend/src/GerenciadorTarefas.Api -n GerenciadorTarefas.Api --use-controllers
```

Pacotes principais a avaliar/adicionar:

``` bash
dotnet add backend/src/GerenciadorTarefas.Api package Npgsql.EntityFrameworkCore.PostgreSQL
dotnet add backend/src/GerenciadorTarefas.Api package Microsoft.EntityFrameworkCore.Design
dotnet add backend/src/GerenciadorTarefas.Api package Microsoft.AspNetCore.Authentication.JwtBearer
```

A integração Firebase deve utilizar biblioteca e configuração
compatíveis com a estratégia de validação escolhida. Não adicionar
provedores de login externos.

## 6.8. Docker Compose

Serviços: - PostgreSQL 16+. - API ASP.NET Core. - Cloudflare Tunnel.

Requisitos: - Volume nomeado para persistência do PostgreSQL. - Senhas
por variáveis de ambiente. - Banco sem exposição pública. - API
acessível internamente pelo túnel. - Health checks e dependências de
inicialização. - Política de reinício adequada.

Não utilizar senha fixa de exemplo em produção.

## 6.9. Comandos comuns

Frontend:

``` bash
cd frontend
npm install
npm run dev
npm run build
```

Backend:

``` bash
dotnet restore
dotnet build
dotnet test
dotnet run --project backend/src/GerenciadorTarefas.Api
```

Migrations (ajustar o caminho do projeto conforme o diretório de
execução):

``` bash
dotnet ef migrations add InitialCreate
dotnet ef database update
```

Docker:

``` bash
docker compose -f infra/docker-compose.yml up -d
docker compose -f infra/docker-compose.yml ps
docker compose -f infra/docker-compose.yml logs -f
docker compose -f infra/docker-compose.yml down
```

`docker compose down` não deve ser acompanhado de `-v` em operação
normal, pois `-v` remove volumes e pode apagar dados persistidos.

## 6.10. Convenções de código

-   Nomes de tipos e métodos em inglês ou português de forma
    consistente; escolher um padrão no início.
-   DTOs separados das entidades do banco.
-   Regras de negócio não devem ficar concentradas nos controllers.
-   Não retornar entidades EF diretamente na API.
-   Validar toda entrada no backend.
-   Usar migrations para evolução do banco.
-   Cobrir transições de estado com testes automatizados.
