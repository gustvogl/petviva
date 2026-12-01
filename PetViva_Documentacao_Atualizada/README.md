# PetViva

Sistema web de gestão veterinária com **Supabase** (autenticação e banco PostgreSQL) e **Vercel** (hospedagem).

## Funcionalidades da versão base

- Login e logout usando Supabase Auth.
- Painel com indicadores e próximos agendamentos.
- Cadastro, consulta, pesquisa, edição e desativação de tutores.
- Cadastro, consulta, pesquisa, edição e desativação de pets vinculados a tutores.
- Cadastro e consulta de agendamentos, filtros e atualização de status.
- Consulta de perfis de usuários.

## Tecnologias

- HTML, CSS e JavaScript
- Vite
- `@supabase/supabase-js`
- Supabase Auth e PostgreSQL com Row Level Security (RLS)
- Vercel

## Estrutura de documentação

- [`docs/DOCUMENTACAO.md`](docs/DOCUMENTACAO.md): visão geral, arquitetura, funcionalidades, dados e segurança.
- [`docs/INSTALACAO.md`](docs/INSTALACAO.md): configuração do Supabase, variáveis de ambiente e publicação na Vercel.
- [`03_script_criacao_supabase.sql`](03_script_criacao_supabase.sql): script SQL do banco, políticas e permissões.
- [`02_diagrama_entidade_relacionamento.mmd`](02_diagrama_entidade_relacionamento.mmd): diagrama entidade-relacionamento em Mermaid.
- [`01_documentacao_software_petviva.pdf`](01_documentacao_software_petviva.pdf): documentação em PDF.

## Início rápido

1. Crie um projeto no Supabase.
2. No SQL Editor do Supabase, execute `03_script_criacao_supabase.sql`.
3. Configure as variáveis `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY` no arquivo `.env` local.
4. Instale as dependências com `npm install`.
5. Inicie o ambiente local com `npm run dev`.

Consulte [`docs/INSTALACAO.md`](docs/INSTALACAO.md) para o passo a passo completo.

## Segurança importante

Use somente a chave pública/anon (ou publishable) no frontend. **Nunca** coloque `service_role` ou chaves secretas em arquivos `VITE_*`, no GitHub ou no navegador. O acesso aos dados depende das políticas RLS do Supabase.

## Situação do projeto

Esta documentação descreve a versão base do projeto. Antes de usar com dados reais, revise as políticas de acesso e teste todos os fluxos com contas de diferentes permissões. Não considere o sistema pronto para produção sem esses testes.
