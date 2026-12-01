# PetViva — Documentação do sistema

## 1. Apresentação

O PetViva é uma aplicação web voltada à organização da rotina de uma clínica veterinária. A versão base reúne informações de tutores, pets e agendamentos em uma interface web, com autenticação de usuários.

## 2. Objetivo

Centralizar os cadastros essenciais e facilitar a consulta e o acompanhamento dos agendamentos, utilizando serviços gerenciados do Supabase e hospedagem na Vercel.

## 3. Funcionalidades

### Autenticação

- Entrar e sair com Supabase Auth.
- Associar o usuário autenticado a um registro na tabela `profiles`.
- Considerar o estado ativo e o perfil do usuário nas permissões do banco.

### Painel

- Exibir indicadores de tutores ativos e pets ativos.
- Mostrar informações de agendamentos do dia e próximos atendimentos.

### Tutores

- Cadastrar e consultar tutores.
- Pesquisar registros.
- Editar dados e desativar cadastros.

### Pets

- Cadastrar pets associados a um tutor.
- Consultar e pesquisar registros.
- Editar dados e desativar cadastros.

### Agendamentos

- Registrar um agendamento para um pet e seu tutor.
- Consultar e filtrar por data ou status.
- Atualizar o status do agendamento.

### Usuários

- Consultar perfis de usuários conforme as permissões configuradas.
- A promoção do primeiro usuário a administrador é feita no banco, conforme o procedimento de instalação.

## 4. Arquitetura

A aplicação utiliza uma arquitetura web simples, sem servidor de aplicação próprio:

- **Frontend:** HTML, CSS, JavaScript e Vite.
- **Autenticação:** Supabase Auth.
- **Persistência:** PostgreSQL gerenciado pelo Supabase.
- **Acesso aos dados:** biblioteca `@supabase/supabase-js`, diretamente do navegador.
- **Hospedagem:** Vercel.

O navegador usa a URL do projeto Supabase e a chave pública do projeto. As permissões reais de leitura e gravação são aplicadas no banco por meio de Row Level Security (RLS).

## 5. Modelo de dados

O script SQL cria as tabelas públicas abaixo:

| Tabela | Finalidade |
|---|---|
| `profiles` | Dados do perfil associado a um usuário do Supabase Auth, incluindo nome, e-mail, perfil e situação ativa. |
| `tutores` | Dados de contato e identificação dos responsáveis pelos pets. |
| `pets` | Dados dos animais e referência ao tutor responsável. |
| `agendamentos` | Data e hora, pet, tutor, motivo, status, observações e usuário que registrou. |

Relacionamentos principais:

- Um tutor pode estar associado a vários pets.
- Um pet pode ter vários agendamentos.
- Um tutor pode estar associado a vários agendamentos.
- Um perfil corresponde a um usuário do Supabase Auth.

O diagrama está em [`../02_diagrama_entidade_relacionamento.mmd`](../02_diagrama_entidade_relacionamento.mmd).

## 6. Regras e status

- Cada pet deve referenciar um tutor existente.
- Cada agendamento referencia um pet e um tutor.
- Status previstos para agendamento: `AGENDADO`, `CONFIRMADO`, `CONCLUIDO` e `CANCELADO`.
- Perfis previstos: `ADMIN` e `ATENDENTE`.
- As políticas incluídas no script permitem operações nas tabelas operacionais a usuários autenticados cujo perfil esteja ativo.
- A consulta de perfis é limitada ao próprio usuário ou ao administrador, conforme a política instalada.

## 7. Segurança

O script habilita RLS nas tabelas e cria políticas para limitar o acesso. A chave pública do Supabase pode ser utilizada no frontend quando as políticas estiverem corretamente configuradas. A chave `service_role` e qualquer chave secreta não devem ser colocadas no frontend, em variáveis `VITE_*` ou em repositórios públicos.

Antes de utilizar dados reais, valide as políticas com usuários de teste, incluindo usuário ativo, inativo, administrador e atendente. Revise também as regras de privacidade, retenção e backup adequadas à operação.

## 8. Limitações e validação pendente

A documentação descreve a estrutura prevista na versão base e não representa uma certificação de segurança ou de conformidade. É necessário testar a aplicação conectada ao projeto Supabase real, conferir os fluxos de autenticação e cadastros, revisar permissões e validar a implantação antes do uso operacional.
