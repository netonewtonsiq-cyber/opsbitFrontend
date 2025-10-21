# Google Analytics - Eventos Implementados

Este documento descreve todos os eventos de monitoramento implementados no Google Analytics para o projeto Opsbit.

## ID de Medição

- **Measurement ID**: `G-29YEERTL39`

## Estrutura de Eventos

Todos os eventos seguem o padrão:

```typescript
{
  action: string,      // A ação realizada (ex: 'click', 'create', 'delete')
  category: string,    // Categoria do evento (ex: 'User', 'Strategy', 'Integration')
  label?: string,      // Descrição adicional
  value?: number       // Valor numérico (opcional)
}
```

---

## 📊 Eventos Implementados

### 🔐 Autenticação (User)

| Evento             | Categoria | Action   | Label                                | Local              | Descrição                      |
| ------------------ | --------- | -------- | ------------------------------------ | ------------------ | ------------------------------ |
| **Login Sucesso**  | User      | `login`  | `email`                              | `LoginForm.tsx`    | Rastreia login bem-sucedido    |
| **Login Erro**     | Error     | `error`  | `Login failed - LoginForm`           | `LoginForm.tsx`    | Rastreia falhas no login       |
| **Signup Sucesso** | User      | `signup` | `email`                              | `RegisterForm.tsx` | Rastreia cadastro bem-sucedido |
| **Signup Erro**    | Error     | `error`  | `Registration failed - RegisterForm` | `RegisterForm.tsx` | Rastreia falhas no cadastro    |

### 🔗 Integrações (Integration)

| Evento                          | Categoria   | Action   | Label                        | Local                  | Descrição                               |
| ------------------------------- | ----------- | -------- | ---------------------------- | ---------------------- | --------------------------------------- |
| **Abrir Modal Nova Integração** | Integration | `click`  | `Open New Integration Modal` | `integracoes/page.tsx` | Usuário clica para adicionar integração |
| **Deletar Integração**          | Integration | `delete` | `Integration Deleted`        | `integracoes/page.tsx` | Integração excluída com sucesso         |

### 🎯 Estratégias (Strategy)

| Evento                       | Categoria | Action   | Label                                           | Local                       | Descrição                            |
| ---------------------------- | --------- | -------- | ----------------------------------------------- | --------------------------- | ------------------------------------ |
| **Abrir Nova Estratégia**    | Strategy  | `click`  | `Open New Strategy Page`                        | `estrategias/page.tsx`      | Usuário navega para criar estratégia |
| **Visualizar Detalhes**      | Strategy  | `click`  | `View Strategy Details`                         | `estrategias/page.tsx`      | Usuário visualiza uma estratégia     |
| **Criar Estratégia Sucesso** | Strategy  | `create` | `Strategy Created - [Nome]`                     | `estrategias/nova/page.tsx` | Estratégia criada com sucesso        |
| **Criar Estratégia Erro**    | Error     | `error`  | `Strategy creation failed - NovaEstrategiaPage` | `estrategias/nova/page.tsx` | Falha ao criar estratégia            |

### 💳 Assinaturas & Conversões (Subscription)

| Evento                    | Categoria    | Action                 | Label                                           | Local                 | Descrição                           |
| ------------------------- | ------------ | ---------------------- | ----------------------------------------------- | --------------------- | ----------------------------------- |
| **Selecionar Plano**      | Subscription | `click`                | `Plan Selected - [Nome]`                        | `assinatura/page.tsx` | Usuário seleciona um plano          |
| **Aplicar Cupom Sucesso** | Subscription | `apply_coupon_success` | `Coupon Applied - [Código]`                     | `assinatura/page.tsx` | Cupom aplicado com sucesso          |
| **Aplicar Cupom Erro**    | Subscription | `apply_coupon_error`   | `Coupon Applied - [Código]`                     | `assinatura/page.tsx` | Falha ao aplicar cupom              |
| **Invoice Criada**        | Subscription | `invoice_created`      | `Plan - [Nome]`                                 | `assinatura/page.tsx` | Invoice de pagamento criada         |
| **Trial Iniciado**        | Subscription | `trial_started`        | `Plan - [Nome]`                                 | `assinatura/page.tsx` | Período trial ativado               |
| **Assinatura Criada**     | Subscription | `subscription_created` | `Plan - [Nome]`                                 | `assinatura/page.tsx` | Assinatura paga criada              |
| **Conversão Trial**       | Conversion   | `conversion`           | `Trial Subscription`                            | `assinatura/page.tsx` | Conversão de trial                  |
| **Conversão Assinatura**  | Conversion   | `conversion`           | `Subscription Created`                          | `assinatura/page.tsx` | Conversão de assinatura (com valor) |
| **Erro Assinatura**       | Error        | `error`                | `Subscription creation failed - AssinaturaPage` | `assinatura/page.tsx` | Falha ao criar assinatura           |

---

## 🛠️ Funções Utilitárias

### Arquivo: `/lib/google-analytics.ts`

#### Funções Principais

**1. pageview(url: string)**

```typescript
// Rastrear mudança de página
pageview('/home');
```

**2. event({ action, category, label?, value? })**

```typescript
// Evento customizado
event({
  action: 'click',
  category: 'Button',
  label: 'Export Data',
  value: 100,
});
```

**3. trackButtonClick(buttonName: string, location?: string)**

```typescript
// Rastrear clique em botão
trackButtonClick('Download Report', 'Dashboard');
```

**4. trackFormSubmit(formName: string, success: boolean)**

```typescript
// Rastrear envio de formulário
trackFormSubmit('Contact Form', true);
```

**5. trackLogin(method: string)**

```typescript
// Rastrear login
trackLogin('google');
trackLogin('email');
```

**6. trackSignup(method: string)**

```typescript
// Rastrear cadastro
trackSignup('email');
```

**7. trackError(errorMessage: string, errorLocation?: string)**

```typescript
// Rastrear erro
trackError('API timeout', 'UserProfile');
```

**8. trackConversion(conversionName: string, value?: number)**

```typescript
// Rastrear conversão
trackConversion('Purchase', 299.9);
```

---

## 📈 Métricas no Google Analytics

### Principais KPIs Rastreados

1. **Funil de Conversão**

   - Cadastros (Signups)
   - Logins
   - Seleção de Plano
   - Trial Iniciado
   - Assinatura Criada

2. **Engajamento**

   - Criação de Estratégias
   - Criação de Integrações
   - Navegação entre páginas

3. **Conversões com Valor**

   - Assinaturas (com valor em R$)
   - Aplicação de Cupons

4. **Erros**
   - Falhas de Login/Cadastro
   - Falhas na Criação de Estratégias
   - Falhas na Criação de Assinaturas

---

## 🎯 Como Visualizar no Google Analytics

### Dashboard Recomendado

1. **Eventos em Tempo Real**

   - Vá para: Realtime > Events
   - Visualize eventos sendo disparados

2. **Relatório de Eventos**

   - Vá para: Reports > Engagement > Events
   - Filtre por categoria: User, Strategy, Integration, Subscription

3. **Funil de Conversão**

   - Vá para: Reports > Conversions
   - Configure funil personalizado:
     1. signup → Plan Selected → Subscription Created

4. **Análise de Erros**
   - Vá para: Reports > Engagement > Events
   - Filtre por categoria: Error

---

## 💡 Próximos Passos

### Eventos Adicionais Sugeridos

1. **Seguros**

   - Criar Seguro
   - Ativar/Desativar Seguro

2. **Performance**

   - Tempo de carregamento de páginas
   - Tempo de resposta de APIs

3. **Comportamento do Usuário**

   - Scroll depth
   - Tempo na página
   - Click maps

4. **Automações**
   - Ativar/Desativar Automação
   - Configurar Rolling

---

## 🔍 Debug & Teste

Para testar os eventos localmente:

1. Abra o DevTools do navegador
2. Vá para a aba Network
3. Filtre por "google-analytics.com" ou "gtag"
4. Execute ações na aplicação
5. Verifique as requisições sendo enviadas

Ou use a extensão:

- [Google Analytics Debugger](https://chrome.google.com/webstore/detail/google-analytics-debugger/)

---

## 📝 Notas Importantes

- Todos os eventos são enviados apenas após interatividade da página (estratégia `afterInteractive`)
- Os eventos não bloqueiam o carregamento da página
- Dados são anonimizados conforme LGPD
- Eventos com valor monetário são importantes para ROI

---

**Data de Implementação**: Outubro 2025
**Versão**: 1.0
**Measurement ID**: G-29YEERTL39
