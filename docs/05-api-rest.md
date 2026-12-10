# 5. Contrato da API REST

## 5.1. Convenções

Base URL de produção ilustrativa:

``` text
https://api.<dominio-configurado>/api/v1
```

Desenvolvimento local ilustrativo:

``` text
http://localhost:5000/api/v1
```

Todas as rotas de tarefas exigem autenticação Firebase.

Cabeçalho:

``` http
Authorization: Bearer <FIREBASE_ID_TOKEN>
Content-Type: application/json
```

O backend determina o usuário pelo token. O cliente não pode escolher o
proprietário de uma tarefa.

Formato de erro recomendado:

``` json
{
  "type": "validation_error",
  "title": "Não foi possível salvar a tarefa",
  "status": 400,
  "errors": {
    "dataPlanejada": ["A data informada não é válida."]
  }
}
```

Os nomes abaixo são uma proposta de contrato. Podem ser ajustados
durante a implementação, preservando as regras funcionais.

## 5.2. Autenticação

A autenticação primária ocorre diretamente no Firebase Client SDK. A API
não recebe senha e não cria tokens próprios.

Endpoints opcionais para perfil local:

  Método    Rota    Finalidade
  --------- ------- ----------------------------------------------
  `GET`     `/me`   Obter perfil local vinculado ao Firebase UID
  `PATCH`   `/me`   Atualizar campos locais de perfil, se houver

No primeiro acesso autenticado, o backend pode criar o registro local do
usuário caso ainda não exista.

## 5.3. Tarefas

  Método     Rota                            Finalidade
  ---------- ------------------------------- -----------------------------------------
  `GET`      `/tasks?date=YYYY-MM-DD`        Listar tarefas do dia
  `GET`      `/tasks/{id}`                   Consultar uma tarefa
  `POST`     `/tasks`                        Criar tarefa
  `PATCH`    `/tasks/{id}`                   Editar tarefa permitida
  `POST`     `/tasks/{id}/complete`          Concluir tarefa
  `POST`     `/tasks/{id}/undo-completion`   Desfazer conclusão
  `POST`     `/tasks/{id}/postpone`          Adiar tarefa
  `POST`     `/tasks/{id}/cancel`            Cancelar tarefa
  `DELETE`   `/tasks/{id}`                   Excluir permanentemente tarefa elegível

A consulta diária deve retornar os campos necessários para agrupar e
ordenar a lista, incluindo indicador calculado de atraso e conclusão
tardia.

## 5.4. Exemplo de criação

``` json
{
  "titulo": "Estudar programação",
  "dataPlanejada": "2026-12-10",
  "tipoHorario": "HORARIO_ESPECIFICO",
  "periodoDia": null,
  "horarioPlanejado": "19:30:00",
  "local": "Casa",
  "observacoes": "Revisar APIs REST",
  "lembreteEm": "2026-12-10T18:45:00-03:00"
}
```

Exemplo para período:

``` json
{
  "titulo": "Ir à academia",
  "dataPlanejada": "2026-12-10",
  "tipoHorario": "PERIODO",
  "periodoDia": "NOITE",
  "horarioPlanejado": null,
  "local": "Academia",
  "observacoes": null,
  "lembreteEm": null
}
```

Exemplo de dia inteiro:

``` json
{
  "titulo": "Organizar documentos",
  "dataPlanejada": "2026-12-10",
  "tipoHorario": "DIA_INTEIRO",
  "periodoDia": null,
  "horarioPlanejado": null,
  "local": null,
  "observacoes": null,
  "lembreteEm": null
}
```

## 5.5. Exemplo de resposta de tarefa

``` json
{
  "id": "uuid",
  "titulo": "Estudar programação",
  "dataPlanejada": "2026-12-10",
  "tipoHorario": "HORARIO_ESPECIFICO",
  "periodoDia": null,
  "horarioPlanejado": "19:30:00",
  "local": "Casa",
  "observacoes": "Revisar APIs REST",
  "status": "PENDENTE",
  "atrasada": false,
  "concluidaComAtraso": false,
  "lembreteEm": "2026-12-10T21:45:00Z",
  "concluidaEm": null,
  "criadaEm": "2026-12-08T12:00:00Z",
  "atualizadaEm": "2026-12-08T12:00:00Z"
}
```

`atrasada` e `concluidaComAtraso` são indicadores calculados pelo
backend, não valores enviados pelo cliente.

## 5.6. Adiamento

Rota:

``` http
POST /tasks/{id}/postpone
```

Payload ilustrativo:

``` json
{
  "novaData": "2026-12-12",
  "novoTipoHorario": "PERIODO",
  "novoPeriodoDia": "TARDE",
  "novoHorario": null
}
```

O backend deve: 1. Verificar que a tarefa pertence ao usuário. 2.
Verificar que a tarefa não está concluída nem cancelada. 3. Registrar o
agendamento anterior em `historico_adiamentos`. 4. Atualizar o
agendamento atual. 5. Recalcular/atualizar o lembrete. 6. Confirmar a
operação em uma transação.

## 5.7. Conclusão

Rota:

``` http
POST /tasks/{id}/complete
```

O backend registra a hora real da conclusão. O cliente não deve enviar
`concluidaEm` como fonte de verdade.

## 5.8. Desfazer conclusão

Rota:

``` http
POST /tasks/{id}/undo-completion
```

O backend retorna a tarefa para `PENDENTE`, limpa a conclusão vigente e
recalcula o indicador de atraso. Se houver histórico de eventos,
registra a reversão.

## 5.9. Cancelamento e exclusão

Cancelar:

``` http
POST /tasks/{id}/cancel
```

Excluir:

``` http
DELETE /tasks/{id}
```

O endpoint de exclusão deve rejeitar tarefa concluída ou cancelada
conforme a regra definida. A tarefa concluída exige desfazer conclusão
antes da exclusão. O cancelamento preserva o registro e cancela
lembretes pendentes.

## 5.10. Notificações e dispositivos

  Método     Rota                   Finalidade
  ---------- ---------------------- -------------------------------------------
  `POST`     `/push-devices`        Registrar token/subscrição do dispositivo
  `DELETE`   `/push-devices/{id}`   Remover token/subscrição
  `GET`      `/push-devices`        Listar dispositivos registrados

O formato do payload depende da decisão final de provedor (FCM ou Web
Push padrão).

## 5.11. Segurança dos endpoints

-   Toda rota deve validar o token Firebase.
-   A API deve obter o UID do token validado.
-   O backend deve resolver `usuario_id` internamente.
-   Todas as consultas devem filtrar por `usuario_id`.
-   IDs aleatórios não substituem autorização.
-   Respostas não devem revelar dados de outro usuário.
-   A API deve validar transições de estado no servidor.
