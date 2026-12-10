# 4. Especificação do Banco de Dados

## 4.1. Princípios

O banco de dados será PostgreSQL 16+ e será acessado pelo backend .NET
por meio do Entity Framework Core.

O modelo antigo continha categorias, templates de rotina e recorrências.
Essas tabelas foram removidas do modelo do MVP atual.

O modelo proposto prioriza: - Separação entre identidade Firebase e
dados internos. - Isolamento por usuário. - Tarefa pontual. - Registro
de agendamento planejado. - Histórico de adiamentos. - Registro de
conclusão. - Agendamento e entrega de lembretes push.

## 4.2. Entidades

### 4.2.1. `usuarios`

Representa o usuário local da aplicação, vinculado ao Firebase
Authentication.

  -----------------------------------------------------------------------
  Campo             Tipo sugerido     Restrições        Descrição
  ----------------- ----------------- ----------------- -----------------
  `id`              `BIGINT`          PK, identity      Identificador
                                                        interno

  `firebase_uid`    `VARCHAR(128)`    NOT NULL, UNIQUE  UID emitido pelo
                                                        Firebase

  `email`           `VARCHAR(255)`    NOT NULL, UNIQUE  E-mail atual da
                                                        conta

  `nome_exibicao`   `VARCHAR(100)`    NULL              Nome de exibição,
                                                        se coletado

  `criado_em`       `TIMESTAMPTZ`     NOT NULL          Criação do perfil
                                                        local

  `atualizado_em`   `TIMESTAMPTZ`     NOT NULL          Última
                                                        atualização
  -----------------------------------------------------------------------

O Firebase é a fonte de verdade para credenciais. O banco local não
armazena senha.

### 4.2.2. `tarefas`

Entidade principal do sistema.

  --------------------------------------------------------------------------------
  Campo                 Tipo sugerido     Restrições        Descrição
  --------------------- ----------------- ----------------- ----------------------
  `id`                  `UUID`            PK                Identificador
                                                            público/estável

  `usuario_id`          `BIGINT`          FK, NOT NULL      Proprietário

  `titulo`              `VARCHAR(150)`    NOT NULL          Título da tarefa

  `data_planejada`      `DATE`            NOT NULL          Data atual planejada

  `tipo_horario`        `VARCHAR(30)`     NOT NULL          `DIA_INTEIRO`,
                                                            `PERIODO`,
                                                            `HORARIO_ESPECIFICO`

  `periodo_dia`         `VARCHAR(20)`     NULL              `MANHA`, `TARDE`,
                                                            `NOITE`

  `horario_planejado`   `TIME`            NULL              Hora exata, se
                                                            aplicável

  `local`               `VARCHAR(255)`    NULL              Texto livre

  `observacoes`         `TEXT`            NULL              Informações adicionais

  `status`              `VARCHAR(20)`     NOT NULL          `PENDENTE`,
                                                            `CONCLUIDA`,
                                                            `CANCELADA`

  `lembrete_em`         `TIMESTAMPTZ`     NULL              Data/hora independente
                                                            para o lembrete

  `concluida_em`        `TIMESTAMPTZ`     NULL              Momento real da
                                                            conclusão

  `criada_em`           `TIMESTAMPTZ`     NOT NULL          Criação

  `atualizada_em`       `TIMESTAMPTZ`     NOT NULL          Última alteração

  `cancelada_em`        `TIMESTAMPTZ`     NULL              Momento do
                                                            cancelamento
  --------------------------------------------------------------------------------

O campo `data_planejada` representa o agendamento atual. Quando a tarefa
é adiada, esse campo recebe a nova data; o agendamento anterior é
preservado em `historico_adiamentos`.

### 4.2.3. `historico_adiamentos`

Armazena cada mudança de data/horário realizada por adiamento.

  Campo                     Tipo sugerido   Restrições     Descrição
  ------------------------- --------------- -------------- -------------------------
  `id`                      `UUID`          PK             Identificador
  `tarefa_id`               `UUID`          FK, NOT NULL   Tarefa
  `data_anterior`           `DATE`          NOT NULL       Data antes do adiamento
  `tipo_horario_anterior`   `VARCHAR(30)`   NOT NULL       Tipo anterior
  `periodo_anterior`        `VARCHAR(20)`   NULL           Período anterior
  `horario_anterior`        `TIME`          NULL           Horário anterior
  `data_nova`               `DATE`          NOT NULL       Data após adiamento
  `tipo_horario_novo`       `VARCHAR(30)`   NOT NULL       Tipo novo
  `periodo_novo`            `VARCHAR(20)`   NULL           Período novo
  `horario_novo`            `TIME`          NULL           Horário novo
  `adiada_em`               `TIMESTAMPTZ`   NOT NULL       Momento da ação

Cada adiamento insere uma nova linha. Não atualizar ou apagar linhas
anteriores.

### 4.2.4. `dispositivos_push`

Armazena os registros necessários para enviar notificações aos
dispositivos do usuário.

  ------------------------------------------------------------------------------
  Campo             Tipo sugerido     Restrições        Descrição
  ----------------- ----------------- ----------------- ------------------------
  `id`              `UUID`            PK                Identificador

  `usuario_id`      `BIGINT`          FK, NOT NULL      Proprietário

  `token`           `TEXT`            NOT NULL, UNIQUE  Token/subscrição
                                                        conforme provedor

  `provedor`        `VARCHAR(30)`     NOT NULL          Provedor, por exemplo
                                                        `FCM`

  `plataforma`      `VARCHAR(30)`     NULL              Navegador/dispositivo,
                                                        se conhecido

  `ativo`           `BOOLEAN`         NOT NULL DEFAULT  Se pode receber push
                                      TRUE              

  `criado_em`       `TIMESTAMPTZ`     NOT NULL          Registro

  `ultimo_uso_em`   `TIMESTAMPTZ`     NULL              Último uso/atualização
  ------------------------------------------------------------------------------

O formato exato de `token` depende da escolha final entre FCM e Web Push
padrão.

### 4.2.5. `notificacoes`

Fila e histórico de lembretes que devem ser processados pelo backend.

  -----------------------------------------------------------------------
  Campo             Tipo sugerido     Restrições        Descrição
  ----------------- ----------------- ----------------- -----------------
  `id`              `UUID`            PK                Identificador

  `tarefa_id`       `UUID`            FK, NOT NULL      Tarefa
                                                        relacionada

  `usuario_id`      `BIGINT`          FK, NOT NULL      Proprietário

  `disparar_em`     `TIMESTAMPTZ`     NOT NULL          Momento
                                                        programado

  `mensagem`        `TEXT`            NULL              Texto enviado ou
                                                        a enviar

  `status`          `VARCHAR(20)`     NOT NULL          `PENDENTE`,
                                                        `ENVIADA`,
                                                        `CANCELADA`,
                                                        `FALHA`

  `tentativas`      `INTEGER`         NOT NULL DEFAULT  Número de
                                      0                 tentativas

  `enviada_em`      `TIMESTAMPTZ`     NULL              Momento do envio

  `ultimo_erro`     `TEXT`            NULL              Último erro
                                                        técnico

  `criada_em`       `TIMESTAMPTZ`     NOT NULL          Criação

  `atualizada_em`   `TIMESTAMPTZ`     NOT NULL          Atualização
  -----------------------------------------------------------------------

Uma tarefa terá no máximo um lembrete ativo no MVP. Caso a necessidade
mude, o modelo poderá ser expandido para múltiplos lembretes por tarefa.

### 4.2.6. `historico_eventos_tarefa` (proposta)

Tabela opcional recomendada para preservar eventos relevantes,
especialmente conclusão e reversão de conclusão.

  -----------------------------------------------------------------------------
  Campo             Tipo sugerido     Restrições        Descrição
  ----------------- ----------------- ----------------- -----------------------
  `id`              `UUID`            PK                Identificador

  `tarefa_id`       `UUID`            FK, NOT NULL      Tarefa

  `tipo_evento`     `VARCHAR(40)`     NOT NULL          `CONCLUIDA`,
                                                        `CONCLUSAO_DESFEITA`,
                                                        `CANCELADA`, etc.

  `ocorrido_em`     `TIMESTAMPTZ`     NOT NULL          Momento do evento

  `detalhes`        `JSONB`           NULL              Dados adicionais do
                                                        evento
  -----------------------------------------------------------------------------

A necessidade de auditoria completa não foi explicitamente decidida. A
tabela é recomendada para não perder o histórico quando a conclusão for
desfeita.

## 4.3. Enums e domínios

### Status de tarefa

-   `PENDENTE`
-   `CONCLUIDA`
-   `CANCELADA`

`ATRASADA` não é um status persistido: é um indicador calculado para
tarefas pendentes.

### Tipo de horário

-   `DIA_INTEIRO`
-   `PERIODO`
-   `HORARIO_ESPECIFICO`

### Período

-   `MANHA`
-   `TARDE`
-   `NOITE`

### Status de notificação

-   `PENDENTE`
-   `ENVIADA`
-   `CANCELADA`
-   `FALHA`

## 4.4. Regras de consistência

1.  `DIA_INTEIRO`: `periodo_dia` e `horario_planejado` devem ser nulos.
2.  `PERIODO`: `periodo_dia` deve ser preenchido e `horario_planejado`
    deve ser nulo.
3.  `HORARIO_ESPECIFICO`: `horario_planejado` deve ser preenchido e
    `periodo_dia` deve ser nulo.
4.  `CONCLUIDA`: `concluida_em` deve estar preenchido.
5.  `PENDENTE`: `concluida_em` deve estar nulo na representação do
    estado atual.
6.  `CANCELADA`: `cancelada_em` deve estar preenchido.
7.  `lembrete_em` é opcional e independente do horário planejado.
8.  O backend deve validar essas condições antes de persistir.
9.  Toda tarefa deve pertencer a um usuário.
10. O backend deve impedir referências cruzadas entre usuários.

## 4.5. Cálculo de atraso no domínio

O atraso pode ser calculado sem persistir um campo `atrasada`.

-   `HORARIO_ESPECIFICO`:
    `data_planejada + horario_planejado + 5 minutos`.
-   `DIA_INTEIRO`: início do dia seguinte à `data_planejada`.
-   `PERIODO`: início do dia seguinte à `data_planejada`.

A tarefa está atrasada se: - o estado atual for `PENDENTE`; e - o
instante atual for maior ou igual ao limite calculado.

A conclusão ocorreu com atraso se `concluida_em` for maior ou igual ao
limite calculado.

O cálculo depende do fuso horário do usuário/instalação. A estratégia de
fuso horário precisa ser confirmada; armazenar instantes reais em UTC
(`TIMESTAMPTZ`) e aplicar o fuso configurado na apresentação é a
abordagem recomendada.

## 4.6. Relacionamentos

``` text
usuarios 1 ───── N tarefas
usuarios 1 ───── N dispositivos_push
usuarios 1 ───── N notificacoes

tarefas 1 ───── N historico_adiamentos
tarefas 1 ───── N notificacoes
tarefas 1 ───── N historico_eventos_tarefa
```

## 4.7. SQL inicial proposto

O SQL abaixo é uma referência inicial. As migrations do Entity Framework
Core devem ser a fonte de verdade do esquema em desenvolvimento.

``` sql
CREATE TABLE usuarios (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    firebase_uid VARCHAR(128) NOT NULL UNIQUE,
    email VARCHAR(255) NOT NULL UNIQUE,
    nome_exibicao VARCHAR(100),
    criado_em TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    atualizado_em TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE tarefas (
    id UUID PRIMARY KEY,
    usuario_id BIGINT NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
    titulo VARCHAR(150) NOT NULL,
    data_planejada DATE NOT NULL,
    tipo_horario VARCHAR(30) NOT NULL,
    periodo_dia VARCHAR(20),
    horario_planejado TIME,
    local VARCHAR(255),
    observacoes TEXT,
    status VARCHAR(20) NOT NULL DEFAULT 'PENDENTE',
    lembrete_em TIMESTAMPTZ,
    concluida_em TIMESTAMPTZ,
    criada_em TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    atualizada_em TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    cancelada_em TIMESTAMPTZ,

    CONSTRAINT ck_tarefas_tipo_horario
        CHECK (tipo_horario IN ('DIA_INTEIRO', 'PERIODO', 'HORARIO_ESPECIFICO')),

    CONSTRAINT ck_tarefas_periodo
        CHECK (periodo_dia IS NULL OR periodo_dia IN ('MANHA', 'TARDE', 'NOITE')),

    CONSTRAINT ck_tarefas_status
        CHECK (status IN ('PENDENTE', 'CONCLUIDA', 'CANCELADA')),

    CONSTRAINT ck_tarefas_agendamento
        CHECK (
            (tipo_horario = 'DIA_INTEIRO' AND periodo_dia IS NULL AND horario_planejado IS NULL)
            OR
            (tipo_horario = 'PERIODO' AND periodo_dia IS NOT NULL AND horario_planejado IS NULL)
            OR
            (tipo_horario = 'HORARIO_ESPECIFICO' AND periodo_dia IS NULL AND horario_planejado IS NOT NULL)
        ),

    CONSTRAINT ck_tarefas_conclusao
        CHECK (
            (status = 'CONCLUIDA' AND concluida_em IS NOT NULL)
            OR
            (status <> 'CONCLUIDA' AND concluida_em IS NULL)
        ),

    CONSTRAINT ck_tarefas_cancelamento
        CHECK (
            (status = 'CANCELADA' AND cancelada_em IS NOT NULL)
            OR
            (status <> 'CANCELADA' AND cancelada_em IS NULL)
        )
);

CREATE INDEX ix_tarefas_usuario_data
    ON tarefas (usuario_id, data_planejada);

CREATE INDEX ix_tarefas_usuario_status_data
    ON tarefas (usuario_id, status, data_planejada);

CREATE TABLE historico_adiamentos (
    id UUID PRIMARY KEY,
    tarefa_id UUID NOT NULL REFERENCES tarefas(id) ON DELETE CASCADE,
    data_anterior DATE NOT NULL,
    tipo_horario_anterior VARCHAR(30) NOT NULL,
    periodo_anterior VARCHAR(20),
    horario_anterior TIME,
    data_nova DATE NOT NULL,
    tipo_horario_novo VARCHAR(30) NOT NULL,
    periodo_novo VARCHAR(20),
    horario_novo TIME,
    adiada_em TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX ix_historico_adiamentos_tarefa
    ON historico_adiamentos (tarefa_id, adiada_em DESC);

CREATE TABLE dispositivos_push (
    id UUID PRIMARY KEY,
    usuario_id BIGINT NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
    token TEXT NOT NULL UNIQUE,
    provedor VARCHAR(30) NOT NULL,
    plataforma VARCHAR(30),
    ativo BOOLEAN NOT NULL DEFAULT TRUE,
    criado_em TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    ultimo_uso_em TIMESTAMPTZ
);

CREATE INDEX ix_dispositivos_push_usuario_ativo
    ON dispositivos_push (usuario_id, ativo);

CREATE TABLE notificacoes (
    id UUID PRIMARY KEY,
    tarefa_id UUID NOT NULL REFERENCES tarefas(id) ON DELETE CASCADE,
    usuario_id BIGINT NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
    disparar_em TIMESTAMPTZ NOT NULL,
    mensagem TEXT,
    status VARCHAR(20) NOT NULL DEFAULT 'PENDENTE',
    tentativas INTEGER NOT NULL DEFAULT 0,
    enviada_em TIMESTAMPTZ,
    ultimo_erro TEXT,
    criada_em TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    atualizada_em TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT ck_notificacoes_status
        CHECK (status IN ('PENDENTE', 'ENVIADA', 'CANCELADA', 'FALHA'))
);

CREATE INDEX ix_notificacoes_pendentes_disparo
    ON notificacoes (disparar_em)
    WHERE status = 'PENDENTE';

CREATE TABLE historico_eventos_tarefa (
    id UUID PRIMARY KEY,
    tarefa_id UUID NOT NULL REFERENCES tarefas(id) ON DELETE CASCADE,
    tipo_evento VARCHAR(40) NOT NULL,
    ocorrido_em TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    detalhes JSONB
);
```

## 4.8. Observações de implementação

-   O SQL é uma proposta de partida, não um script final imutável.
-   Definir se o ID de `tarefas` será UUID ou BIGINT antes da primeira
    migration.
-   A tabela `notificacoes` deve ser protegida contra envios duplicados;
    o worker precisa usar transações/concorrência adequadas.
-   Ao alterar ou cancelar um lembrete, atualizar o registro pendente
    existente ou marcá-lo como cancelado e criar outro.
-   Ao adiar uma tarefa, a operação de inserir histórico e atualizar
    tarefa deve ocorrer na mesma transação.
-   A política de exclusão deve respeitar o histórico que se deseja
    preservar. A exclusão permanente da tarefa poderá remover registros
    dependentes por cascata, conforme o SQL proposto.
