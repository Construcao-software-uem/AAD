# Agenda Acadêmica Digital (AAD)

Projeto desenvolvido na disciplina de Construção de Software da Universidade Estadual de Maringá (UEM).

A Agenda Acadêmica Digital tem como objetivo centralizar a divulgação e a consulta de eventos acadêmicos, como palestras, cursos, workshops e semanas acadêmicas. A plataforma permitirá que a comunidade universitária acompanhe eventos de interesse e que organizadores gerenciem suas atividades.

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

É necessário ter Node.js e npm instalados. O projeto foi executado inicialmente com Node.js 24.21.0 e npm 11.19.0.

### 1. Clonar o repositório

```bash
git clone https://github.com/isadantasb/AAD.git
cd AAD
```

### 2. Instalar as dependências

```bash
npm ci
```

### 3. Iniciar a aplicação

```bash
npm run dev
```

Acesse http://localhost:3000 no navegador.

Para encerrar a execução, pressione `Ctrl+C` no terminal.

## Configuração do banco de dados

O projeto usa PostgreSQL. Cada pessoa roda o banco na própria máquina.

### 1. Instalar o PostgreSQL 17

Baixe o instalador em https://www.postgresql.org/download/windows/ 

Durante a instalação, manter a porta **5432** e definir a senha.

### 2. Configurar a conexão

Copie o arquivo `.env.example` para `.env.local` e troque `SUA_SENHA` pela senha do `postgres`:

```
DATABASE_URL=postgresql://postgres:SUA_SENHA@localhost:5432/aad
```

O `.env.local` é ignorado pelo Git, então a senha não vai para o repositório. Se a senha tiver caracteres especiais, substitua-os na URL (`@` → `%40`, `#` → `%23`, `/` → `%2F`, `:` → `%3A`).

### 3. Criar o banco, as tabelas e os dados de teste

```bash
npm run db:setup
```

O comando cria o banco `aad` (se ainda não existir) e executa os arquivos da pasta `database/`:

- `schema.sql`: cria as tabelas;
- `seed.sql`: insere dados de teste (um administrador, um organizador, um aluno e dois eventos).

Rode o mesmo comando sempre que alguém alterar o `schema.sql`. Ele apaga e recria as tabelas, então os dados locais são perdidos.
