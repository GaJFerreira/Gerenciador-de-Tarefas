# 2. Regras de Negócio e Fluxos

## 2.1. Ciclo de vida

O estado persistido da tarefa será separado do indicador de atraso.

Estados persistidos propostos:

-   `PENDENTE`
-   `CONCLUIDA`
-   `CANCELADA`

O atraso não é um estado final e não exige alteração do estado
persistido. É uma condição calculada enquanto a tarefa estiver pendente.

Isso permite que uma tarefa continue pendente no banco e seja
apresentada como atrasada na interface. Quando concluída depois do
prazo, continua registrada como concluída, com a informação de que a
conclusão ocorreu com atraso.

## 2.2. Criação

### Campos

1.  Título: obrigatório.
2.  Data planejada: obrigatória.
3.  Tipo de horário: obrigatório.
4.  Período: obrigatório quando o tipo for `PERIODO`.
5.  Horário: obrigatório quando o tipo for `HORARIO_ESPECIFICO`.
6.  Local: opcional e texto livre.
7.  Observações: opcionais.
8.  Lembrete: opcional.

### Regras

-   A data inicial do formulário será o dia selecionado na tela
    principal.
-   A data não pode ser anterior ao dia atual no momento da criação.
-   O local não terá autocomplete, geolocalização, mapa ou validação de
    endereço.
-   Não haverá categorias.
-   Não haverá duração estimada.
-   Um lembrete pode ser configurado independentemente do horário da
    tarefa.

## 2.3. Modal de criação e edição

A criação ocorrerá em um modal centralizado, estilizado e responsivo.

O modal deve: - Exibir campos com hierarquia visual clara. - Validar
campos obrigatórios. - Exibir mensagens de erro próximas aos campos. -
Oferecer feedback de sucesso ou falha. - Respeitar o tema escuro. - Ter
cantos pouco arredondados. - Usar transições e estados de
hover/foco/clique. - Ser utilizável em telas pequenas.

O modal de edição deve reutilizar a mesma estrutura, preenchendo os
dados atuais da tarefa.

## 2.4. Organização da lista

A lista é diária e agrupada pela data selecionada.

Ordem lógica sugerida: 1. Dia inteiro. 2. Manhã. 3. Tarde. 4. Noite. 5.
Horários específicos, em ordem crescente.

A posição visual dos grupos deve ser consistente. Dentro de um mesmo
grupo de período, a ordenação adicional ainda não foi especificada; pode
ser por horário, quando houver horário associado, ou pela ordem de
criação.

## 2.5. Cálculo de atraso

Atraso é calculado apenas para tarefas com estado `PENDENTE`.

### Horário específico

A tarefa passa a ser atrasada cinco minutos depois do horário planejado.

Exemplo: - Data: 10/12. - Horário: 14:00. - Limite de tolerância: até
14:05. - A partir de 14:05, se ainda pendente, a tarefa é apresentada
como atrasada.

A regra de fronteira deve ser implementada de forma consistente.
Proposta: considerar atrasada quando
`agora >= data_hora_planejada + 5 minutos`.

### Dia inteiro

Uma tarefa de dia inteiro passa a ser atrasada no início do dia seguinte
(00:00 da data posterior), se continuar pendente.

### Período do dia

Uma tarefa marcada para manhã, tarde ou noite passa a ser atrasada no
início do dia seguinte (00:00 da data posterior), se continuar pendente.

### Consequências

-   A tarefa atrasada não muda automaticamente de data.
-   Ela permanece no dia originalmente planejado.
-   O usuário pode concluí-la com atraso ou adiá-la.
-   Atraso é um indicador calculado; não é necessário executar um
    processo que altere todas as tarefas à meia-noite.
-   A interface deve atualizar o indicador quando a aplicação estiver
    aberta. O mecanismo exato de atualização em tempo real deve ser
    definido durante a implementação.

## 2.6. Conclusão

Ao concluir uma tarefa: - O estado passa para `CONCLUIDA`. - O backend
registra `concluida_em` com data e hora reais. - A data planejada não é
alterada. - A tarefa permanece associada ao dia planejado. - Se a
conclusão ocorrer depois do limite de atraso, a interface apresenta a
tarefa como concluída com atraso. - O sistema não deve apagar o
agendamento original.

A conclusão com atraso é derivada da comparação entre `concluida_em` e o
limite calculado a partir do agendamento planejado.

## 2.7. Desfazer conclusão

O usuário pode desfazer a conclusão de uma tarefa.

Ao desfazer: - O estado volta para `PENDENTE`. - O registro de conclusão
deixa de ser considerado uma conclusão vigente. - A data e o horário
planejados permanecem. - Se o limite planejado já tiver passado, a
tarefa volta a aparecer como atrasada.

Proposta de implementação: manter um registro de eventos de
conclusão/desfazer em uma tabela de histórico, em vez de apagar
fisicamente o timestamp anterior. A necessidade de auditoria completa é
uma decisão técnica proposta; o comportamento obrigatório é que a tarefa
volte a pendente e seja recalculada.

## 2.8. Adiamento

O adiamento é uma ação explícita em que o usuário escolhe: - Nova data
(obrigatória). - Novo horário (opcional; pode alterar o tipo de horário,
se o formulário permitir).

Ao adiar: 1. Registrar o agendamento anterior. 2. Atualizar a data
planejada para a nova data. 3. Atualizar o tipo de horário e os valores
de período/horário, conforme a escolha. 4. Manter a tarefa pendente. 5.
Exibir a tarefa na nova data. 6. Preservar o evento de adiamento no
histórico.

O histórico deve permitir identificar: - Data e horário anteriores. -
Data e horário novos. - Momento em que o adiamento ocorreu.

Uma tarefa adiada não permanece como pendência no dia antigo; ela passa
a aparecer na nova data. O histórico do agendamento anterior continua
preservado.

A regra de validação para escolher uma nova data passada não foi
definida. Recomenda-se impedir nova data anterior ao dia atual, mas isso
precisa ser confirmado.

## 2.9. Edição

-   Qualquer tarefa que não esteja concluída pode ser editada.
-   Tarefas pendentes e atrasadas podem ser editadas.
-   Alterações no agendamento de uma tarefa pendente devem recalcular
    seu atraso e atualizar seu lembrete.
-   Tarefas concluídas não podem ter data ou horário planejados
    alterados diretamente.
-   Para alterar data ou horário de uma tarefa concluída, o usuário deve
    primeiro desfazer a conclusão.
-   Tarefas concluídas podem receber correções de observações ou outros
    dados que não apaguem nem modifiquem o registro de conclusão.
-   O comportamento de edição de tarefas canceladas não foi definido; a
    recomendação é não permitir edição direta, exigindo reativação
    explícita caso essa funcionalidade seja desejada futuramente.

## 2.10. Cancelamento

-   O usuário pode cancelar qualquer tarefa que não esteja concluída.
-   A tarefa cancelada permanece associada à data original.
-   O estado passa para `CANCELADA`.
-   Ela deixa de ser tratada como pendente.
-   Continua acessível no histórico.
-   Deve ter aparência visual própria e discreta.
-   O cancelamento não equivale à exclusão.

Uma tarefa cancelada não deve disparar lembretes futuros. Lembretes
ainda não enviados devem ser cancelados.

## 2.11. Exclusão permanente

-   Tarefas pendentes podem ser excluídas permanentemente.
-   A interface deve pedir confirmação antes da exclusão.
-   Tarefas canceladas permanecem no histórico e não são excluídas como
    consequência do cancelamento.
-   Tarefas concluídas não podem ser excluídas diretamente.
-   Para excluir uma tarefa concluída, o usuário precisa desfazer a
    conclusão primeiro; depois, se estiver pendente, poderá excluí-la.
-   A exclusão remove o registro da tarefa e os dados dependentes
    conforme a política de integridade definida no banco.

A exclusão é diferente do cancelamento: excluir remove o registro;
cancelar preserva o histórico.

## 2.12. Lembretes e notificações

### Configuração

-   O lembrete é opcional por tarefa.
-   O usuário escolhe a data/hora do lembrete independentemente do
    horário da tarefa.
-   O lembrete pode ocorrer antes do horário planejado ou em outro
    momento escolhido pelo usuário.
-   O lembrete depende de permissão de notificação do
    navegador/dispositivo.

### Canais

1.  **Push:** notificação no dispositivo por meio do navegador,
    inclusive quando a aplicação não estiver aberta, dentro das
    limitações do navegador, sistema operacional e permissões.
2.  **Toast:** aviso visual dentro da aplicação quando ela estiver
    aberta.

### Regras operacionais

-   O backend mantém o agendamento do lembrete.
-   O backend deve processar lembretes devidos por um serviço em segundo
    plano.
-   A aplicação aberta pode apresentar toast quando receber o evento
    correspondente.
-   Se o usuário negar a permissão, o sistema deve informar que push
    está indisponível e não deve afirmar que a notificação foi enviada.
-   Alterar ou remover um lembrete deve atualizar/cancelar o agendamento
    anterior.
-   Adiar uma tarefa exige revisar o lembrete: o lembrete antigo não
    pode continuar ativo inadvertidamente.
-   Cancelar ou excluir uma tarefa deve cancelar lembretes pendentes.
-   A política de lembrete ao desfazer conclusão ainda precisa ser
    definida.

### Tecnologia de push

A documentação técnica original não especificava um provedor de push.
Como a aplicação já utiliza Firebase, a proposta é avaliar Firebase
Cloud Messaging (FCM) para Web Push, com service worker e tokens de
dispositivos registrados no backend. A adoção final e os detalhes de
configuração constam como pendência técnica.

## 2.13. Sincronização entre dispositivos

-   O usuário entra com a mesma conta em diferentes dispositivos.
-   Os dados são persistidos no PostgreSQL do servidor próprio.
-   O frontend consulta e altera os dados por meio da API REST.
-   O backend aplica as mesmas regras independentemente do dispositivo.
-   A sessão Firebase identifica o usuário, mas não armazena a lista
    principal de tarefas.

A sincronização é baseada em dados centralizados na API. Não foi
definido suporte offline com edição e sincronização posterior no MVP.

## 2.14. Regras de integridade essenciais

-   Uma tarefa sempre pertence a um usuário.
-   Uma operação só pode consultar ou alterar tarefas do usuário
    autenticado.
-   `HORARIO_ESPECIFICO` exige horário.
-   `PERIODO` exige um período válido.
-   `DIA_INTEIRO` não utiliza horário nem período.
-   Título não pode ser vazio.
-   Data planejada é obrigatória.
-   Uma tarefa concluída não pode ter agendamento alterado sem desfazer
    a conclusão.
-   Uma tarefa cancelada não pode continuar gerando lembretes.
-   O histórico de adiamentos não pode ser sobrescrito por um adiamento
    posterior.
