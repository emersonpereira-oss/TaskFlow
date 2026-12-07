# TaskFlow — correções implementadas

## Funcionalidades
- Formulário para criar tarefas com título, descrição, prioridade e prazo.
- Edição de tarefas existentes.
- Exclusão com confirmação.
- Marcação de tarefas como concluídas ou pendentes.
- Filtros para todas, pendentes e concluídas.
- Atualização em tempo real usando `onSnapshot` do Firestore.
- Mensagens de erro e estado de carregamento durante operações.

## Salvamento e segurança
- A criação grava a tarefa na coleção `tarefas`, incluindo o UID do usuário autenticado e timestamps do servidor.
- A edição e a exclusão verificam se a tarefa pertence ao usuário antes de alterar os dados.
- O perfil do usuário é salvo com `merge: true`, evitando sobrescrever outros campos existentes.
- Foi incluído `firestore.rules` para restringir leitura e alterações ao dono de cada tarefa.

## Importante: publicar as regras no Firebase
O arquivo `firestore.rules` precisa ser publicado no Console do Firebase em **Firestore Database → Regras** (ou pelo Firebase CLI). Sem regras que permitam as operações ao usuário autenticado, o Firestore pode rejeitar o salvamento mesmo com o código correto.

## Executar
Na pasta `TaskFlow/TaskFlow/TaskFlowExpo`:

```bash
npm install
npx expo start
```

O projeto continua usando a configuração Firebase que já estava no arquivo `src/services/firebase.ts`.
