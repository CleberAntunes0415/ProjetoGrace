# Rede Assistência

Plataforma web para **comunicação e colaboração** entre profissionais da **assistência social**: mensagens em tempo real, gestão de casos (assistidos) com histórico em notas e compartilhamento de arquivos com **permissões** (privado, conversa ou caso). Inclui **autenticação** de usuários e interface pensada para **acessibilidade** básica (rótulos, foco, textos de apoio).

---

## Funcionalidades

### Autenticação e usuários

- **Cadastro** e **login** com e-mail e senha.
- **Sessão** via JWT (JSON Web Token); senhas armazenadas com **hash** (bcrypt).
- Listagem de **colegas** para iniciar conversas e atribuir casos (com busca por nome ou e-mail).
- **Rate limit** nas rotas de autenticação para reduzir abuso.

### Comunicação

- **Conversas diretas** entre dois profissionais (criação ou retomada automática da mesma conversa).
- **Grupos** com nome e seleção de membros.
- **Lista de conversas** com prévia da última mensagem.
- **Envio e histórico** de mensagens por conversa.
- **Tempo real** com **Socket.io**: novas mensagens aparecem para quem está na conversa sem precisar recarregar a página.

### Gestão de casos

- **Cadastro de casos** com título, descrição, responsável opcional e **colaboradores**.
- **Listagem** dos casos aos quais o usuário tem acesso (criador, responsável ou colaborador).
- **Página do caso**: edição de título, descrição, **status** (aberto, em andamento, encerrado) e responsável.
- **Colaboradores adicionais** após a criação.
- **Histórico em notas**: registro cronológico com autor e data (auditoria simples do acompanhamento).

### Materiais (arquivos)

- **Upload** de arquivos (limite configurado no servidor, por padrão 15 MB).
- **Visibilidade**:
  - **Privado**: apenas quem enviou.
  - **Conversa**: membros da conversa escolhida.
  - **Caso**: quem tem acesso ao caso (criador, responsável ou colaborador).
- **Listagem** dos arquivos que o usuário pode ver.
- **Download** autenticado (token JWT); o servidor valida permissão antes de enviar o arquivo.

### Interface e experiência

- **React** com rotas (áreas: Início, Comunicação, Casos, Materiais).
- Layout responsivo; **não** abra `client/index.html` direto no navegador — use o servidor de desenvolvimento (Vite).
- Estilização em **CSS** global (tipografia, componentes, telas de auth e chat).

### API e dados

- API REST sob o prefixo `/api`.
- Banco **SQLite** (arquivo local) com esquema relacional (usuários, conversas, mensagens, casos, notas, arquivos, permissões implícitas nas regras de negócio).
- **Seed** opcional com usuários de demonstração.

---

## Tecnologias utilizadas

### Frontend (`client/`)

| Tecnologia | Uso |
|------------|-----|
| **React 18** | Interface de usuário |
| **React Router** | Navegação e rotas protegidas |
| **Vite** | Build e servidor de desenvolvimento |
| **Socket.io-client** | Mensagens em tempo real |
| **JavaScript (JSX)** | Linguagem do projeto |

### Backend (`server/`)

| Tecnologia | Uso |
|------------|-----|
| **Node.js** | Runtime JavaScript no servidor |
| **Express** | API HTTP (REST) |
| **Socket.io** | WebSocket / comunicação em tempo real |
| **better-sqlite3** | Banco de dados SQLite |
| **jsonwebtoken** | Tokens JWT |
| **bcryptjs** | Hash de senhas |
| **multer** | Upload multipart (arquivos) |
| **uuid** | Nomes únicos dos arquivos no disco |
| **helmet** | Cabeçalhos HTTP de segurança |
| **cors** | Controle de origem (frontend) |
| **express-rate-limit** | Limite de requisições (login/registro) |
| **dotenv** | Variáveis de ambiente |

### Outros

- **SQLite**: arquivo `server/data/app.db` (criado automaticamente).
- Arquivos enviados: pasta `server/uploads/`.

---

## Estrutura do repositório

```
grace/
├── client/                 # Frontend React (Vite)
│   ├── index.html
│   ├── src/
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   ├── index.css
│   │   ├── api.js
│   │   ├── context/
│   │   ├── layout/
│   │   └── pages/
│   └── package.json
├── server/                 # Backend Node (Express + Socket.io)
│   ├── src/
│   │   ├── index.js
│   │   ├── db.js
│   │   ├── auth.js
│   │   ├── seed.js
│   │   ├── realtime.js
│   │   ├── routes/
│   │   └── services/
│   ├── data/               # SQLite (gerado após rodar a API)
│   ├── uploads/            # Arquivos enviados (gerado após uploads)
│   ├── .env.example
│   └── package.json
├── README.md
└── INSTRUCOES.txt
```

---

## Pré-requisitos

- **Node.js** 18 ou superior (recomendado **20+**).
- **npm** (vem com o Node).

---

## Passo a passo — como executar

### 1. Obter o projeto

Se o código já estiver na sua máquina, abra o terminal na pasta raiz do projeto (onde estão `client` e `server`).

### 2. Backend (API)

```bash
cd server
npm install
```

**Variáveis de ambiente (opcional em desenvolvimento):**

- Já pode existir um arquivo `server/.env`. Para criar do zero, copie o modelo:

```bash
# Windows (PowerShell)
Copy-Item .env.example .env
```

Edite `.env` se precisar:

| Variável | Descrição |
|----------|-----------|
| `PORT` | Porta da API (padrão: `4000`) |
| `JWT_SECRET` | Chave secreta para assinar JWT (**altere em produção**) |
| `CLIENT_ORIGIN` | Origem do frontend permitida no CORS (ex.: `http://localhost:5173`) |

**Popular usuários de demonstração (opcional):**

```bash
npm run seed
```

Senha dos usuários demo: **`demo123`**. E-mails exemplo:

- `maria.silva@exemplo.org`
- `joao.santos@exemplo.org`
- `ana.costa@exemplo.org`

**Iniciar o servidor:**

```bash
npm start
```

A API ficará em **http://localhost:4000**. Verificação rápida: **http://localhost:4000/api/health**

Para desenvolvimento com reinício automático ao editar arquivos:

```bash
npm run dev
```

### 3. Frontend (interface)

Abra **outro** terminal:

```bash
cd client
npm install
npm run dev
```

O Vite mostrará um endereço (em geral **http://localhost:5173**). Abra esse endereço no navegador.

**Importante:** não abra `client/index.html` com duplo clique no Explorer. O projeto depende do Vite para compilar JSX e servir os módulos.

### 4. Usar a aplicação

1. Com **servidor** (`server`) e **client** (`client` com `npm run dev`) rodando.
2. Acesse **http://localhost:5173**.
3. **Cadastre-se** ou entre com um usuário criado pelo `npm run seed`.
4. Explore **Comunicação**, **Gestão de casos** e **Materiais**.

O frontend, em desenvolvimento, encaminha `/api` e `/socket.io` para o backend na porta 4000 (veja `client/vite.config.js`).

---

## Scripts úteis

| Onde | Comando | Descrição |
|------|---------|-----------|
| `server` | `npm start` | Sobe a API + Socket.io |
| `server` | `npm run dev` | API com `--watch` |
| `server` | `npm run seed` | Insere usuários demo |
| `client` | `npm run dev` | Interface em modo desenvolvimento |
| `client` | `npm run build` | Gera `client/dist` para produção |
| `client` | `npm run preview` | Testa o build localmente |

---

## Endpoints da API (resumo)

Rotas principais (todas sob **http://localhost:4000**, prefixo **`/api`**, exceto health):

- `GET /api/health` — status do serviço.
- `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me` — autenticação.
- `GET /api/users` — listagem/busca de usuários (requer token).
- `GET/POST /api/conversations` — conversas, mensagens, grupos, diretas.
- `GET/POST/PATCH /api/cases` — casos, notas, colaboradores.
- `GET/POST /api/files`, `GET /api/files/:id/download` — materiais.

O header **`Authorization: Bearer <token>`** é necessário nas rotas protegidas.

---

## Publicar online só para demonstração (grátis)

Objetivo: mostrar o sistema para alguém à distância, **sem fins comerciais**. Em planos gratuitos, costuma haver **limite de uso**, **“hibernação”** após inatividade (o primeiro acesso após um tempo pode demorar ~1 minuto) e, em muitos serviços, **disco efêmero**: o banco SQLite e os arquivos em `uploads` podem **zerar** ao redeployar ou reiniciar — para uma demo isso costuma ser aceitável (rode `npm run seed` de novo ou cadastre usuários na interface).

### Abordagem recomendada: um site só (API + interface no mesmo endereço)

Assim o navegador usa o **mesmo domínio** para páginas, `/api` e **Socket.io** (chat em tempo real), sem precisar mudar o frontend para outra URL.

1. Suba o código para um repositório **Git** (por exemplo GitHub, privado ou público).
2. No seu computador, gere o build da interface:
   ```bash
   cd client
   npm install
   npm run build
   ```
   Isso cria a pasta `client/dist`.
3. No provedor (abaixo), o **build** deve instalar dependências do `server`, garantir que `client/dist` exista (rodando o build do `client` no passo de build) e o **start** deve subir o Node com variáveis corretas.

**Variáveis de ambiente no servidor:**

| Variável | Exemplo | Obrigatório na demo |
|----------|---------|----------------------|
| `SERVE_STATIC` | `1` | Sim, para servir o React |
| `CLIENT_ORIGIN` | `https://nome-do-app.onrender.com` | Sim: URL **pública exata** do site (com `https`, sem barra no final) |
| `JWT_SECRET` | string longa e aleatória | Sim |
| `PORT` | (geralmente definido pelo provedor) | Deixe automático se o host preencher |

Opcional: `CLIENT_DIST` — caminho absoluto para a pasta `dist` se o layout no servidor for diferente do padrão (`client/dist` em relação à raiz do repositório).

4. Depois do primeiro deploy, no painel do host ou via SSH (se existir), execute **uma vez** o seed, se quiser usuários demo:
   ```bash
   npm run seed
   ```
   (na pasta `server`, com o mesmo ambiente / banco que a aplicação usa).

### Provedores gratuitos comuns (exemplos)

- **[Render](https://render.com)** — “Web Service” gratuito para Node: conecta o GitHub, define comando de build e start. Hibernação e disco efêmero no free tier; simples para TCC/demo.
- **[Railway](https://railway.app)** — costuma oferecer créditos / plano free com limites; verifique a política atual.
- **[Fly.io](https://fly.io)** — tem camada gratuita com limites; exige um pouco mais de configuração (`fly.toml`).
- **[Cyclic](https://www.cyclic.sh)** — Node sem servidor “dormindo” em alguns casos; limitações de disco/ephemeral — conferir documentação.

Não é necessário pagar para **mostrar** o projeto; apenas leia os termos de cada serviço (uso razoável, sem spam, etc.).

### Passo a passo completo — Render (demonstração gratuita)

Siga na ordem. O resultado é **um único endereço** `https://<nome-do-serviço>.onrender.com` com interface, API e chat em tempo real.

#### Parte A — Código no GitHub

1. Crie uma conta em [github.com](https://github.com) (se ainda não tiver).
2. Crie um **repositório** novo (pode ser **privado**).
3. No seu computador, na pasta raiz do projeto (`grace`, onde estão `client` e `server`):
   - Confirme que **não** vai subir segredo: o arquivo `server/.env` deve estar no **`.gitignore`** (já está na raiz do projeto).
4. Envie o código para o GitHub (exemplo com branch `main`):
   ```bash
   git init
   git add .
   git commit -m "Projeto Rede Assistência"
   git branch -M main
   git remote add origin https://github.com/SEU_USUARIO/SEU_REPO.git
   git push -u origin main
   ```
   (Se o repositório já existir com README, use as instruções que o GitHub mostrar para fazer o primeiro push.)

#### Parte B — Conta e serviço no Render

5. Acesse [render.com](https://render.com) e crie uma conta (pode usar **“Sign up with GitHub”**).
6. No Dashboard, clique em **New +** → **Web Service**.
7. Em **Connect a repository**, autorize o Render a acessar o GitHub e **selecione o repositório** do projeto.
8. Preencha os campos principais:
   - **Name**: escolha um nome único (ex.: `rede-assistencia-grace`). A URL pública será  
     `https://rede-assistencia-grace.onrender.com`  
     (o nome que você colocar aqui define o subdomínio).
   - **Region**: escolha o mais próximo (ex.: **Frankfurt** ou **Ohio**).
   - **Branch**: normalmente `main`.
   - **Root Directory**: deixe **vazio** (a raiz do repo contém `client` e `server`).
   - **Runtime**: **Node**.
   - **Instance type**: **Free**.

#### Parte C — Build e Start

9. **Build Command** (copie e cole exatamente):

   ```bash
   cd client && npm install && npm run build && cd ../server && npm install
   ```

10. **Start Command** (garante usuários demo a cada subida e sobe a API + interface):

    ```bash
    cd server && node src/seed.js && SERVE_STATIC=1 node src/index.js
    ```

    O `seed` usa `INSERT OR IGNORE`: não duplica usuários se já existirem; é seguro rodar sempre em ambiente de demonstração.

#### Parte D — Variáveis de ambiente

11. No mesmo formulário do serviço, abra **Environment** e adicione:

    | Key | Value | Observação |
    |-----|--------|------------|
    | `SERVE_STATIC` | `1` | Obrigatório para servir o React. |
    | `JWT_SECRET` | uma string longa e aleatória | Ex.: 40+ caracteres misturando letras e números. **Não** commite isso no Git. |
    | `CLIENT_ORIGIN` | `https://SEU-NOME.onrender.com` | Use o **mesmo** nome que você definiu no campo **Name** do serviço, com `https` e **sem** barra no final. Ex.: `https://rede-assistencia-grace.onrender.com`. |

    **Não** defina `PORT` manualmente: o Render injeta a porta; o código já usa `process.env.PORT`.

12. (Opcional) **Health Check Path**: `/api/health` — ajuda o Render a saber se o serviço está no ar.

#### Parte E — Primeiro deploy

13. Clique em **Create Web Service**.
14. Acompanhe a aba **Logs**: o build instala pacotes, gera `client/dist` e instala o `server`. O primeiro deploy pode levar **vários minutos**.
15. Quando aparecer **Live**, abra a URL `https://<nome>.onrender.com` no navegador.
16. Se a página demorar no **primeiro** acesso após ficar parada: no plano gratuito o serviço **hiberna**; espere cerca de **30–60 segundos** e atualize.

#### Parte F — Testar a demonstração

17. Entre com um usuário de demonstração (criados pelo seed no start):
    - E-mails: `maria.silva@exemplo.org`, `joao.santos@exemplo.org` ou `ana.costa@exemplo.org`
    - Senha: **`demo123`**
18. Ou use **Cadastro** na própria tela para criar outro usuário.
19. Teste **Comunicação**, **Casos** e **Materiais** como faria no localhost.

#### Limitações do plano gratuito (normal)

- **Dados não são permanentes**: em muitos casos o disco é **efêmero**; novo deploy ou reinício pode apagar o SQLite e a pasta `uploads`. Para demo, isso costuma ser aceitável.
- **Hibernação**: após inatividade, o serviço “dorme”; o próximo acesso pode ser lento.
- **Limite de horas** mensais: consulte a documentação atual do Render.

#### Se algo der errado

- **Build failed**: leia o log; erros comuns são falta de `package.json` no caminho ou comando de build digitado errado.
- **502 / aplicação não sobe**: confira os **Logs** do start; confirme `SERVE_STATIC=1` e que o build gerou `client/dist`.
- **Login ou chat estranhos**: confira se `CLIENT_ORIGIN` é **exatamente** a URL pública (https, sem `/` no final) e se fez **redeploy** depois de mudar variáveis.

#### Atualizar o site depois de mudar o código

20. Faça `git commit` e `git push` no GitHub. No Render, com **Auto-Deploy** ativado na branch certa, um novo deploy inicia sozinho.

---

### Alternativa: front e back separados (Vercel + API em outro host)

É possível colocar só o **build** do React na **Vercel** ou **Netlify** (grátis) e a API no Render. Aí você precisaria:

- apontar o `fetch` / Socket.io para a URL da API (hoje o cliente usa caminhos relativos `/api` e o mesmo host para o socket);
- configurar **CORS** e **Socket.io** com o domínio do front.

Para **demonstração**, o **único serviço** (API + `SERVE_STATIC`) costuma ser bem mais simples.

### Resumo de produção / segurança

- **`JWT_SECRET`** forte e única em qualquer ambiente público.
- **HTTPS** é fornecido pelos hosts acima.
- **Backup**: para dados que importem, copie `server/data/app.db` e `server/uploads/` antes de redeploys em disco efêmero.

---

## Licença e créditos

Projeto acadêmico / TCC — **Rede Assistência**: canal centralizado de comunicação e colaboração para assistentes sociais, alinhado à proposta de trabalho (JavaScript full stack com Node.js e interface web).
