# PetViva — pronto para Vercel + Supabase

Projeto frontend Vite, com autenticação e banco inteiramente no Supabase. Não usa MySQL, Express ou servidor próprio.

## 1) Preparar o Supabase
1. Crie um projeto no Supabase.
2. Abra **SQL Editor → New query**.
3. Cole e execute `supabase/schema.sql`.
4. Em **Project Settings → API** (ou **Connect**, conforme a interface), copie:
   - Project URL
   - chave pública `anon` / `publishable`
5. No Supabase, em **Authentication → URL Configuration**, adicione o domínio de produção da Vercel em **Redirect URLs** (e `http://localhost:5173/**` para desenvolvimento).

## 2) Criar o primeiro usuário administrador
1. Em **Authentication → Users**, crie um usuário com e-mail e senha.
2. O SQL cria automaticamente o registro correspondente em `public.profiles`.
3. No SQL Editor, execute, substituindo pelo e-mail cadastrado:
   ```sql
   update public.profiles set perfil='ADMIN' where email='SEU_EMAIL';
   ```
4. Use esse e-mail e senha na tela de login. Novos usuários criados pelo painel começam como `ATENDENTE`.

## 3) Publicar na Vercel
1. Extraia o ZIP e envie a pasta para um repositório GitHub.
2. Na Vercel, clique em **Add New → Project** e importe o repositório.
3. Framework Preset: **Vite** (normalmente detectado automaticamente).
4. Em **Environment Variables**, crie:
   - `VITE_SUPABASE_URL` = Project URL do Supabase
   - `VITE_SUPABASE_ANON_KEY` = chave pública anon/publishable
5. Clique em **Deploy**. O `vercel.json` já configura build e pasta de saída.

## 4) Rodar localmente (opcional)
1. Instale Node.js LTS.
2. Copie `.env.example` para `.env.local` e preencha as duas variáveis.
3. No terminal da pasta:
   ```bash
   npm install
   npm run dev
   ```
4. Abra o endereço local exibido pelo Vite.

## O que já está implementado
- Login e logout com Supabase Auth.
- Painel com total de tutores, pets e consultas do dia.
- Tutores: cadastrar, listar, pesquisar, editar e desativar.
- Pets: cadastrar, listar, pesquisar, editar e desativar.
- Agendamentos: cadastrar, filtrar por data/status e atualizar status.
- Consulta de perfis de usuários para ADMIN.
- RLS ativado nas tabelas.

## Segurança
- Use apenas a chave `anon`/`publishable` no frontend. **Nunca** use `service_role` ou secret key na Vercel como variável `VITE_` nem no navegador.
- O acesso às tabelas é limitado a usuários autenticados cujo perfil esteja ativo.
- O primeiro administrador é promovido manualmente pelo SQL Editor. Não permita que usuários comuns alterem seu próprio perfil/permissão.
- Faça testes com usuários diferentes antes de inserir dados reais. Configure recuperação de senha, backups e políticas de acesso adequadas ao seu cenário.

## Login e Senha
-gustavo@gmail.com - 123456789

