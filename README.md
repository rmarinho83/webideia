# Moloni Stock Manager

Aplicação web para gestão de stock e números de série integrada com o Moloni.

## Stack

- **Next.js 14** (App Router)
- **NextAuth.js v5** — autenticação Office 365 (Microsoft Entra ID)
- **Prisma 5 + MySQL** — base de dados
- **TailwindCSS** — estilos

## Configuração

### 1. Base de dados MySQL

```sql
CREATE DATABASE moloni_stock CHARACTER SET utf8mb4;
```

### 2. Variáveis de ambiente

Copiar `.env.example` para `.env.local` e preencher:

```
DATABASE_URL="mysql://user:pass@host:3306/moloni_stock"
AUTH_SECRET=""            # openssl rand -base64 32
AZURE_AD_CLIENT_ID=""
AZURE_AD_CLIENT_SECRET=""
AZURE_AD_TENANT_ID=""
MOLONI_CLIENT_ID=""
MOLONI_CLIENT_SECRET=""
MOLONI_USERNAME=""
MOLONI_PASSWORD=""
MOLONI_COMPANY_ID=""
```

### 3. Azure AD — Registar App

1. Portal Azure → Azure Active Directory → App registrations → **New registration**
2. Nome: `Moloni Stock Manager` | Single tenant
3. Redirect URI (Web): `http://localhost:3000/api/auth/callback/microsoft-entra-id`
4. Copiar **Application (client) ID** → `AZURE_AD_CLIENT_ID`
5. Copiar **Directory (tenant) ID** → `AZURE_AD_TENANT_ID`
6. Certificates & secrets → New client secret → copiar valor → `AZURE_AD_CLIENT_SECRET`
7. API permissions → Microsoft Graph → Delegated → `User.Read` → Grant admin consent

### 4. Migrar base de dados

```bash
npm run db:migrate
```

### 5. Arrancar

```bash
npm run dev
```

Abrir [http://localhost:3000](http://localhost:3000).

## Funcionalidades

- Login com Office 365
- Sincronização de stock do Moloni
- Lista de produtos com pesquisa e filtros
- Detalhe por produto com gestão de números de série
- Histórico de sincronizações
