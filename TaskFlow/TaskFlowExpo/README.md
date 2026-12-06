# TaskFlow

Aplicativo mobile de gerenciamento de tarefas desenvolvido com React Native, Expo e Firebase Authentication.

## Autenticação implementada

- Cadastro com nome, e-mail e senha.
- Login com e-mail e senha.
- Logout.
- Persistência da sessão com AsyncStorage no Android/iOS e persistência padrão do Firebase na web.
- Redirecionamento automático: usuários autenticados entram na área principal; visitantes são enviados para login.
- Nome do usuário salvo no perfil do Firebase Authentication.

## Configuração do Firebase

1. Crie um projeto no [Firebase Console](https://console.firebase.google.com/).
2. Abra **Authentication → Sign-in method** e ative **E-mail/senha**.
3. Em **Configurações do projeto → Geral**, registre um app Web e copie as configurações do SDK.
4. Copie `.env.example` para `.env` e preencha os valores:

   ```env
   EXPO_PUBLIC_FIREBASE_API_KEY=...
   EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN=...
   EXPO_PUBLIC_FIREBASE_PROJECT_ID=...
   EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET=...
   EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=...
   EXPO_PUBLIC_FIREBASE_APP_ID=...
   ```

5. Instale as dependências e inicie o Expo:

   ```bash
   npm install
   npx expo start -c
   ```

> As variáveis `EXPO_PUBLIC_*` são incorporadas ao aplicativo. A configuração do Firebase para clientes é pública por natureza; proteja os dados com as regras do Firebase e restrições de chave de API adequadas. Não coloque senhas de serviço ou chaves privadas no app.

## Estrutura principal

- `src/services/firebase.ts`: inicialização do Firebase e persistência da autenticação.
- `src/services/auth.ts`: cadastro, login, logout e mensagens de erro.
- `src/contexts/auth-context.tsx`: observa o estado da autenticação em tempo real.
- `src/app/(auth)/login.tsx`: tela de login.
- `src/app/(auth)/register.tsx`: tela de cadastro.
- `src/app/(app)/index.tsx`: área protegida exibida após o login.
- `src/app/_layout.tsx`: proteção e navegação entre as áreas pública e autenticada.

## Observação

A tela principal nesta entrega demonstra a autenticação e os dados do usuário conectado. As funcionalidades de tarefas e Firestore precisam ser integradas separadamente caso façam parte da próxima etapa do projeto.
