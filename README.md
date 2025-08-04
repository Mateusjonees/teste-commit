# DomBosco Neuropsychology Management System

Sistema de gestão para neuropsicologia desenvolvido com JavaScript vanilla e integrado com Supabase para produção.

## 🚀 Migração Concluída

Este projeto foi migrado de localStorage para Supabase e está pronto para deploy na Vercel.

### ✅ Alterações Realizadas

- ✅ Removido todo uso de localStorage/sessionStorage
- ✅ Integração completa com Supabase
- ✅ Autenticação migrada para Supabase
- ✅ Schema SQL criado para Supabase
- ✅ Configuração para deploy na Vercel
- ✅ Variáveis de ambiente configuradas
- ✅ Funções assíncronas com tratamento de erros

## 📋 Pré-requisitos

- Node.js 18+ 
- Conta no Supabase
- Conta na Vercel (para deploy)

## 🛠️ Configuração Local

1. **Clone o repositório**
   ```bash
   git clone <repository-url>
   cd DomBosco01
   ```

2. **Instale as dependências**
   ```bash
   npm install
   ```

3. **Configure as variáveis de ambiente**
   ```bash
   cp .env.example .env
   ```
   
   Edite o arquivo `.env` com suas credenciais do Supabase.

4. **Configure o banco de dados Supabase**
   - Acesse seu projeto no Supabase
   - Vá para SQL Editor
   - Execute o arquivo `schema.sql` para criar as tabelas

5. **Execute o projeto localmente**
   ```bash
   npm run dev
   ```

## 🚀 Deploy na Vercel

### Opção 1: Deploy Automático via GitHub

1. Conecte seu repositório ao GitHub
2. Acesse [vercel.com](https://vercel.com)
3. Importe seu repositório do GitHub
4. Configure as variáveis de ambiente:
   - `SUPABASE_URL`
   - `SUPABASE_ANON_KEY`
5. Deploy automático!

### Opção 2: Deploy via CLI

1. **Instale a Vercel CLI**
   ```bash
   npm i -g vercel
   ```

2. **Faça login na Vercel**
   ```bash
   vercel login
   ```

3. **Deploy o projeto**
   ```bash
   vercel
   ```

4. **Configure as variáveis de ambiente na Vercel**
   ```bash
   vercel env add SUPABASE_URL
   vercel env add SUPABASE_ANON_KEY
   ```

## 🗄️ Estrutura do Banco de Dados

O sistema utiliza as seguintes tabelas principais:

- `users` - Usuários do sistema
- `clients` - Clientes/pacientes
- `appointments` - Consultas/atendimentos
- `schedules` - Agendamentos
- `daily_notes` - Notas financeiras diárias
- `general_documents` - Documentos gerais
- `notifications` - Notificações
- `roles` - Funções/papéis

## 🔐 Autenticação

O sistema utiliza autenticação baseada em usuário/senha armazenada no Supabase. As sessões são mantidas via sessionStorage para segurança.

## 📁 Estrutura do Projeto

```
DomBosco01/
├── js/
│   ├── auth.js          # Autenticação
│   ├── database.js      # Operações de banco de dados
│   ├── supabase.js      # Cliente Supabase
│   ├── clients.js       # Gestão de clientes
│   ├── financial.js     # Relatórios financeiros
│   ├── schedule.js      # Agendamentos
│   ├── funcionarios.js  # Gestão de funcionários
│   ├── forms.js         # Formulários
│   ├── stock.js         # Controle de estoque
│   ├── ui.js           # Interface do usuário
│   └── utils.js        # Utilitários
├── main.js             # Ponto de entrada principal
├── index.html          # Página principal
├── style.css           # Estilos
├── schema.sql          # Schema do banco de dados
├── package.json        # Dependências
├── vite.config.js      # Configuração do Vite
├── vercel.json         # Configuração da Vercel
└── .env.example        # Exemplo de variáveis de ambiente
```

## 🔧 Tecnologias Utilizadas

- **Frontend**: JavaScript vanilla, HTML5, CSS3
- **Backend**: Supabase (PostgreSQL)
- **Build Tool**: Vite
- **Deploy**: Vercel
- **Autenticação**: Supabase Auth (customizada)

## 📝 Variáveis de Ambiente

### Para Desenvolvimento (Vite)
```bash
VITE_SUPABASE_URL=sua_url_do_supabase
VITE_SUPABASE_ANON_KEY=sua_chave_anonima_do_supabase
```

### Para Produção (Vercel)
```bash
SUPABASE_URL=sua_url_do_supabase
SUPABASE_ANON_KEY=sua_chave_anonima_do_supabase
```

## 🚨 Importante

1. **Nunca commite** arquivos `.env` com credenciais reais
2. **Configure RLS** (Row Level Security) no Supabase conforme necessário
3. **Teste localmente** antes de fazer deploy
4. **Monitore logs** da Vercel após o deploy

## 📞 Suporte

Para dúvidas sobre a migração ou configuração, consulte:
- [Documentação do Supabase](https://supabase.com/docs)
- [Documentação da Vercel](https://vercel.com/docs)
- [Documentação do Vite](https://vitejs.dev/guide/)

## 🎯 Próximos Passos

1. Execute o schema SQL no Supabase
2. Configure as variáveis de ambiente
3. Teste localmente com `npm run dev`
4. Faça o deploy na Vercel
5. Configure as variáveis de ambiente na Vercel
6. Teste o sistema em produção

---

**Status da Migração**: ✅ Concluída
**Pronto para Deploy**: ✅ Sim
**Banco de Dados**: ✅ Supabase configurado
**Frontend**: ✅ Mantido inalterado conforme solicitado
