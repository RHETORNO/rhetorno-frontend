# RHETORNO

Plataforma que prepara quem busca emprego para o mercado de trabalho: analisa o currículo, mostra o que falta para a vaga desejada, recomenda cursos gratuitos com certificado, simula entrevistas por voz com IA e conecta a pessoa a mentores de RH.

Este repositório é o **front-end** (Next.js). A análise de currículo com IA roda numa API .NET separada.

## O que dá para fazer

| Área | Rota | O que faz |
|---|---|---|
| Início | `/home` | Próximo passo, compromisso mais próximo e vagas recomendadas |
| Análise de currículo | `/analise-curriculo` | Envio do PDF, nota, critérios, pontos fortes, lacunas e versão ATS do currículo em PDF |
| Vagas | `/vagas` | Busca de vagas com compatibilidade calculada a partir do currículo; salvar e candidatar |
| Trilha de cursos | `/cursos` | Trilha 3D com as habilidades que faltam; cada uma leva aos cursos gratuitos que a desenvolvem |
| Entrevista com IA | `/mentoria-ia` | Entrevista por voz em tempo real com o Orbe (Azure AI), com leitura de postura e olhar pela câmera (MediaPipe) e relatório no final |
| Mentores de RH | `/agendamento-mentor` | Perfis de mentores, horários disponíveis, agendamento e cancelamento |
| Agenda | `/agenda` | Calendário com as mentorias agendadas e o link da chamada |
| Perfil | `/profile/[username]` | Perfil público com a preparação da pessoa |
| Seja mentor | `/mentor/signup` | Solicitação para entrar como mentor |

As páginas públicas (`/`, `/como-funciona`, `/sobre`) apresentam o produto e os planos.

## Tecnologias

- **Front-end:** Next.js 16 (App Router), React 19 com React Compiler, TypeScript, Tailwind CSS 4, shadcn/ui, motion, GSAP, Three.js com React Three Fiber, MediaPipe Tasks Vision, Recharts e jsPDF
- **Back-end:** Server Actions e Route Handlers do Next.js, API .NET (C#) para a análise de currículo e Azure AI Foundry para a voz e a avaliação da entrevista
- **Banco de dados e autenticação:** Supabase (PostgreSQL com Row Level Security, Auth e Storage)
- **Infra:** Vercel, autenticação na Azure via Entra ID com OIDC

## Como rodar

### Pré-requisitos

- Node.js 20.9 ou superior
- Um projeto no Supabase com as tabelas da plataforma
- A API .NET de análise de currículo rodando (localmente ela responde em `http://localhost:5080`)
- Para a entrevista com IA: [Azure CLI](https://learn.microsoft.com/cli/azure/install-azure-cli) com `az login` feito numa conta com acesso ao recurso da Azure

### Passo a passo

```bash
npm install
cp .env.example .env   # preencha as variáveis da tabela abaixo
npm run dev
```

Abra [http://localhost:3000](http://localhost:3000).

### Variáveis de ambiente

| Variável | Obrigatória | Para quê |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Sim | URL do projeto no Supabase |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Sim | Chave pública do Supabase |
| `NEXT_PUBLIC_API_URL` | Sim | Endereço da API .NET de análise de currículo |
| `SUPABASE_SERVICE_ROLE_KEY` | Sim | Usada só no servidor para salvar a análise de currículo. Nunca use o prefixo `NEXT_PUBLIC_` nela |
| `AZURE_TENANT_ID` | Só na Vercel | Tenant da Azure para o login via OIDC |
| `AZURE_CLIENT_ID` | Só na Vercel | App registrado na Azure para o login via OIDC |
| `CURSOS_ANALISE_SIMULADA` | Não | `true` usa uma análise de currículo de mentira na Trilha de Cursos (só em desenvolvimento) |

Rodando localmente, a autenticação na Azure usa a conta do `az login`; na Vercel, usa OIDC com as duas variáveis acima.

### Scripts

| Comando | O que faz |
|---|---|
| `npm run dev` | Servidor de desenvolvimento |
| `npm run build` | Build de produção |
| `npm run start` | Roda o build de produção |
| `npm run lint` | ESLint |

## Banco de dados

O banco fica no Supabase, com Row Level Security ligado: cada pessoa só lê os próprios dados. O agendamento de mentorias usa as funções `agendar_mentoria` e `cancelar_mentoria`, que reservam o horário com trava para duas pessoas não pegarem o mesmo.

Os tipos do banco ficam em `src/lib/supabase/database.types.ts`.

### Dados de teste

Em `supabase/seeds/` há cenários prontos para apresentar a plataforma. Cada um cria uma análise de currículo concluída, cursos gratuitos com certificado e inscrições, para a Trilha de Cursos mostrar habilidades concluídas, em andamento e faltando:

- `teste-administracao.sql`: Analista Administrativo
- `teste-recursos-humanos.sql`: Analista de RH Júnior

Rode no SQL Editor do Supabase. No fim de cada arquivo há um bloco para tornar aquela área a atual e outro para desfazer o teste. Os scripts procuram o usuário pelo e-mail na linha do `v_uid`; troque pelo e-mail da sua conta antes de rodar.

## Estrutura

```
src/
├── app/
│   ├── (public)/     # landing, como funciona e sobre
│   ├── (auth)/       # login, cadastro e solicitação de mentor
│   ├── (usuario)/    # área logada: home, análise, vagas, cursos, entrevista, mentores, agenda e perfil
│   └── api/          # token de voz e análise da entrevista (Azure)
├── components/       # componentes compartilhados (ui do shadcn, layout, Orbe 3D, acessibilidade)
├── hooks/            # entrevista por voz, leitura de comportamento e câmera
├── lib/              # Supabase, Azure, planos e utilidades
├── services/         # cliente da API .NET
└── workers/          # MediaPipe rodando fora da thread principal
supabase/
└── seeds/            # cenários de teste
```

Cada área em `src/app/(usuario)` segue o mesmo padrão: `_components` para a interface, `_lib` para busca de dados e regras, e `actions.ts` para o que grava no banco.

## Acessibilidade

- Widget do VLibras em todas as páginas, com tradução para Libras
- Tema claro, escuro e automático
- Animações respeitam a preferência de movimento reduzido do sistema

## Equipe

- Cassiano Moura
- Agnes Pereira
- Vitoria Manuela
