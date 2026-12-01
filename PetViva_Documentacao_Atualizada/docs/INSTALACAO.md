# PetViva — Instalação e publicação

Este guia cobre a configuração do Supabase, execução local e publicação na Vercel.

## 1. Pré-requisitos

- Conta no Supabase.
- Conta no GitHub e um repositório com os arquivos do projeto.
- Conta na Vercel conectada ao GitHub.
- Node.js e npm instalados para executar localmente.

## 2. Criar o projeto Supabase

1. Entre no painel do Supabase e crie um projeto.
2. Aguarde a criação do banco de dados.
3. Abra **SQL Editor** no painel do projeto.
4. Abra o arquivo `03_script_criacao_supabase.sql` deste pacote, copie todo o conteúdo e execute no SQL Editor.
5. Confira se as tabelas `profiles`, `tutores`, `pets` e `agendamentos` foram criadas.

O script instala tabelas, relacionamentos, índices, triggers, funções auxiliares, políticas RLS e permissões.

## 3. Criar o primeiro usuário administrador

1. No Supabase, acesse **Authentication → Users**.
2. Crie o usuário inicial com o e-mail e senha que serão utilizados no login.
3. O trigger do banco deve criar o registro correspondente em `public.profiles`.
4. No **SQL Editor**, execute o comando abaixo, substituindo o e-mail pelo e-mail exato do usuário criado:

```sql
update public.profiles
set perfil = 'ADMIN', ativo = true
where email = 'seu-email@exemplo.com';
```

5. Confira se apenas o usuário pretendido recebeu o perfil `ADMIN`.

## 4. Obter as credenciais públicas do Supabase

No painel do projeto, abra **Project Settings → API** (a nomenclatura pode variar conforme a versão do painel) e copie:

- Project URL.
- A chave pública `anon` ou `publishable`.

Não copie nem utilize a chave `service_role`/secret no frontend.

## 5. Configurar o ambiente local

Na pasta principal do projeto, crie um arquivo chamado `.env` com este formato:

```env
VITE_SUPABASE_URL=https://SEU-PROJETO.supabase.co
VITE_SUPABASE_ANON_KEY=SUA_CHAVE_PUBLICA
```

Substitua os valores de exemplo pelos dados do seu projeto. Não compartilhe esse arquivo. O `.gitignore` deve manter `.env` fora do Git.

Instale as dependências e inicie o servidor local:

```bash
npm install
npm run dev
```

Abra no navegador o endereço local informado pelo Vite no terminal.

## 6. Publicar na Vercel

1. Envie o código do projeto para um repositório GitHub.
2. Entre na Vercel e escolha **Add New → Project**.
3. Importe o repositório do PetViva.
4. Confira as configurações de build. Para um projeto Vite, normalmente:
   - Framework Preset: **Vite**.
   - Build Command: `npm run build`.
   - Output Directory: `dist`.
5. Em **Environment Variables**, adicione:
   - `VITE_SUPABASE_URL` = URL do projeto Supabase.
   - `VITE_SUPABASE_ANON_KEY` = chave pública do Supabase.
6. Salve as variáveis e clique em **Deploy**.
7. Após o deploy, abra o endereço fornecido pela Vercel e teste login e operações.

Se o projeto já possuir um arquivo `vercel.json` com configuração de rotas, mantenha-o no repositório.

## 7. Atualizações futuras

Quando houver novos commits na branch conectada à Vercel, a plataforma poderá iniciar um novo deploy automaticamente. Se as variáveis de ambiente forem alteradas, faça um novo deploy para que a versão publicada utilize os novos valores.

## 8. Checklist de validação

- [ ] SQL executado sem erros no projeto Supabase correto.
- [ ] Tabelas e políticas RLS conferidas.
- [ ] Primeiro usuário criado e perfil `ADMIN` confirmado.
- [ ] Variáveis públicas configuradas localmente e na Vercel.
- [ ] Arquivo `.env` não foi enviado ao GitHub.
- [ ] Login e logout testados.
- [ ] Cadastro e edição de tutor testados.
- [ ] Cadastro e edição de pet testados.
- [ ] Criação e atualização de agendamento testadas.
- [ ] Acesso de usuários com diferentes perfis testado.

## 9. Cuidados

- Nunca publique `service_role`, senhas, tokens privados ou arquivos `.env`.
- Não desative RLS para contornar erros de permissão.
- Teste as políticas com usuários sem privilégios administrativos.
- Faça backup e defina procedimentos de recuperação antes de usar dados importantes.
- A implantação técnica não substitui a revisão de segurança e privacidade da organização.
