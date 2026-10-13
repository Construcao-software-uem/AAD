# Estrutura de pastas

```
AAD/
├── app/          → as pag/url mesmo 
├── components/   → componentes reutilizáveis
│   ├── ui/       → coisas mais genéricas: Botao, CampoTexto, Card
│   └── eventos/  → coisas mais específicoas de eventos: EventoCard, EventoForm
├── services/     → os métodos/regras do sistema (criarEvento, realizarInscricao...), um arquivo por módulo
├── lib/          → conexão com o banco e funções auxiliares
├── database/     → scripts do banco: criação das tabelas e dados de teste
├── types/        → os atributos das classes do diagrama (Usuario, Evento...)
├── public/       → imagens e ícones
└── docs/         → pra colocarmos os diagramas e documentação (ajuda a nossa comunicação e fica bnt no git dps)
```

## A regra principal

Pag (`app/`) -> chama o serviço (`services/`) -> que acessa o banco (`lib/db.ts`)

- A página só monta a tela.
- O serviço decide as regras (tem vaga? o e-mail já existe? o usuário pode fazer isso? pipipipopopo).


## Páginas (`app/`)

Cada pasta com um `page.tsx` vira uma URL. 

```
app/
├── login/           → /login (H002)
├── cadastro/        → /cadastro (H001)
├── eventos/         → /eventos (H003)
│   └── [id]/        → /eventos/123, detalhe de um evento
├── perfil/          → /perfil (H006)
├── organizador/     → telas do organizador
└── admin/           → telas do administrador
```

## Serviços (`services/`)

Um arquivo para cada módulo do diagrama de componentes. 

| Arquivo | Módulo |
|---|---|
| `autenticacao.ts` | Autenticação |
| `eventos.ts` | Eventos |
| `inscricoes.ts` | Inscrições (inclui lista de espera) |
| `notificacoes.ts` | Notificações |
| `administracao.ts` | Administração |
| `favoritos.ts` | Favoritos |
| `social.ts` | Social (amigos e seguir organizadores) |
| `recomendacao.ts` | Recomendação |
| `estatisticas.ts` | Estatísticas |

## Banco de dados (`database/`)

Scripts rodados pelo dev com `npm run db:setup`. O site nunca importa esses arquivos (quem conecta o site ao banco é o `lib/db.ts`).

```
database/
├── schema.sql   → cria as tabelas (apaga e recria tudo a cada execução)
├── seed.sql     → dados de teste
└── setup.mjs    → cria o banco "aad" e roda os dois arquivos acima
```

Se mudar o banco, tem que alterar o `schema.sql` (e o `seed.sql`, se precisar) e avise o time para rodar `npm run db:setup` de novo.

## Convenções

- Componentes em PascalCase, um por arquivo: `EventoCard.tsx`.
- Pastas de rota e demais arquivos em minúsculas, com hífen: `minhas-inscricoes/`, `eventos.ts`.
- Código em português, usando os nomes do diagrama de classes (`Evento`, `Inscricao`, `capacidadeMaxima`).
- `"use client"` só em componentes com interação (cliques, estado).
- Imports com o alias `@/`: `import { EventoCard } from "@/components/eventos/EventoCard"`.
- Os arquivos `.gitkeep` só existem para o Git guardar pastas vazias; podem ser apagados quando a pasta tiver arquivos.