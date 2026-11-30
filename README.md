# Agenda Acadêmica Digital (AAD)

Projeto desenvolvido na disciplina de Construção de Software da Universidade Estadual de Maringá (UEM).

A Agenda Acadêmica Digital tem como objetivo centralizar a divulgação e a consulta de eventos acadêmicos, como palestras, cursos, workshops e semanas acadêmicas. A plataforma permite que a comunidade universitária acompanhe eventos de interesse e que organizadores gerenciem suas atividades.

## Equipe

- Isadora Dantas Bruchmam
- Jennifer Caroline Karoleski Borges
- Julia de Araújo Pires
- Leticia Akemi Vieira
- Pedro Henrique Pereira da Silva

## Tecnologias

- Next.js e React
- TypeScript
- Tailwind CSS
- PostgreSQL 

## Como executar

Use Node.js 24 e npm. Para o banco de dados, escolha entre Docker e PostgreSQL instalado na máquina.

### 1. Clonar o repositório e instalar as dependências

```bash
git clone -b develop https://github.com/Construcao-software-uem/AAD.git
cd AAD
npm ci
```

### 2. Configurar o ambiente

Crie o arquivo `.env.local` na raiz do projeto. Para usar o banco com Docker, preencha:

```dotenv
POSTGRES_DB=aad
POSTGRES_USER=postgres
POSTGRES_PASSWORD=SUA_SENHA
DATABASE_URL=postgresql://postgres:SUA_SENHA@localhost:3001/aad
SESSION_SECRET=SUA_CHAVE_DE_SESSAO
```

Substitua `SUA_SENHA` nos dois campos e use uma chave de pelo menos 32 caracteres em `SESSION_SECRET`. Se a senha tiver caracteres especiais, codifique-os apenas na URL (por exemplo, `@` vira `%40`).

Para testar o envio de e-mails, inclua também `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS` e `SMTP_FROM` com os dados do provedor e defina `APP_URL=http://localhost:3000`.

### 3. Preparar o banco de dados

Com Docker, inicie o PostgreSQL e aguarde o banco aceitar conexões:

```bash
docker compose up -d db
```

Se usar PostgreSQL instalado na máquina, crie antes o banco `aad` e ajuste o usuário, a senha e a porta na `DATABASE_URL` (por padrão, `5432`).

Com o banco em execução, rode o comando abaixo na primeira configuração ou após baixar alterações em `database/schema.sql` ou `database/seed.sql`.

```bash
npm run db:setup
```

**Atenção:** o comando apaga os dados locais ao recriar as tabelas e carregar os dados de teste. Se apenas o README mudou, pode pular essa etapa.

### 4. Iniciar a aplicação

```bash
npm run dev
```

Acesse http://localhost:3000 no navegador. Para encerrar a aplicação, pressione `Ctrl+C` no terminal.
