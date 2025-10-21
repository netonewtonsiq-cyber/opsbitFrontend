'use client';

import { ArrowRight, BarChart3, Bot, Lock, RefreshCcw, Shield, TrendingUp, Zap } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';

export default function SobrePage() {
  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-border">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-transparent to-primary/5"></div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 sm:py-32">
          <div className="text-center">
            {/* Logo */}
            <div className="flex justify-center mb-8 animate-in fade-in duration-700">
              <div className="relative">
                <div className="absolute inset-0 bg-primary/20 rounded-2xl blur-2xl"></div>
                <div className="relative bg-primary rounded-2xl p-6 shadow-2xl shadow-primary/30 hover:shadow-primary/50 transition-shadow">
                  <Image
                    src="/logo.png"
                    alt="OpsBit Logo"
                    width={140}
                    height={140}
                    className="w-32 h-32 sm:w-36 sm:h-36"
                    priority
                  />
                </div>
              </div>
            </div>

            <h1 className="text-4xl sm:text-6xl font-bold text-foreground mb-6 animate-in slide-in-from-bottom-4 duration-700 delay-100">
              OpsBit
              <span className="block text-primary mt-2">Estratégias de Opções Automatizadas</span>
            </h1>
            <p className="text-xl sm:text-2xl text-muted-foreground mb-8 max-w-3xl mx-auto animate-in slide-in-from-bottom-4 duration-700 delay-200">
              Automatize suas operações de opções de Bitcoin com estratégias avançadas e rolagem inteligente
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center animate-in slide-in-from-bottom-4 duration-700 delay-300">
              <Link
                href="/login"
                className="inline-flex items-center justify-center px-8 py-4 text-lg font-medium text-primary-foreground bg-primary hover:bg-primary/90 rounded-lg transition-colors shadow-lg shadow-primary/20 hover:shadow-primary/40 hover:scale-105 transition-all"
              >
                Começar Agora
                <ArrowRight className="ml-2 h-5 w-5" />
              </Link>
              <a
                href="#como-funciona"
                className="inline-flex items-center justify-center px-8 py-4 text-lg font-medium text-foreground bg-card hover:bg-card/80 rounded-lg transition-colors border border-border hover:border-primary/50"
              >
                Saiba Mais
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-background">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-foreground mb-4">Por que escolher o OpsBit?</h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              A plataforma completa para gerenciar suas estratégias de opções de Bitcoin
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {/* Feature 1 */}
            <div className="bg-card border border-border rounded-2xl p-8 hover:shadow-xl hover:shadow-primary/10 transition-all hover:border-primary/50">
              <div className="bg-primary rounded-lg w-12 h-12 flex items-center justify-center mb-4">
                <Bot className="h-6 w-6 text-primary-foreground" />
              </div>
              <h3 className="text-xl font-bold text-foreground mb-3">Automação Inteligente</h3>
              <p className="text-muted-foreground">
                Configure suas estratégias uma vez e deixe o sistema executar automaticamente suas rolagens com base em
                regras pré-definidas.
              </p>
            </div>

            {/* Feature 2 */}
            <div className="bg-card border border-border rounded-2xl p-8 hover:shadow-xl hover:shadow-primary/10 transition-all hover:border-primary/50">
              <div className="bg-primary rounded-lg w-12 h-12 flex items-center justify-center mb-4">
                <RefreshCcw className="h-6 w-6 text-primary-foreground" />
              </div>
              <h3 className="text-xl font-bold text-foreground mb-3">Rolagem Automatizada</h3>
              <p className="text-muted-foreground">
                Execute rolagens de forma manual ou automática, com múltiplos métodos de execução para maximizar seus
                lucros.
              </p>
            </div>

            {/* Feature 3 */}
            <div className="bg-card border border-border rounded-2xl p-8 hover:shadow-xl hover:shadow-primary/10 transition-all hover:border-primary/50">
              <div className="bg-primary rounded-lg w-12 h-12 flex items-center justify-center mb-4">
                <Shield className="h-6 w-6 text-primary-foreground" />
              </div>
              <h3 className="text-xl font-bold text-foreground mb-3">Gestão de Risco</h3>
              <p className="text-muted-foreground">
                Controle total sobre seus riscos com limites configuráveis e monitoramento em tempo real de todas suas
                posições.
              </p>
            </div>

            {/* Feature 4 */}
            <div className="bg-card border border-border rounded-2xl p-8 hover:shadow-xl hover:shadow-primary/10 transition-all hover:border-primary/50">
              <div className="bg-primary rounded-lg w-12 h-12 flex items-center justify-center mb-4">
                <BarChart3 className="h-6 w-6 text-primary-foreground" />
              </div>
              <h3 className="text-xl font-bold text-foreground mb-3">Análise Detalhada</h3>
              <p className="text-muted-foreground">
                Acompanhe seus resultados com dashboards completos, histórico de rolagens e métricas de performance.
              </p>
            </div>

            {/* Feature 5 */}
            <div className="bg-card border border-border rounded-2xl p-8 hover:shadow-xl hover:shadow-primary/10 transition-all hover:border-primary/50">
              <div className="bg-primary rounded-lg w-12 h-12 flex items-center justify-center mb-4">
                <Zap className="h-6 w-6 text-primary-foreground" />
              </div>
              <h3 className="text-xl font-bold text-foreground mb-3">Execução Rápida</h3>
              <p className="text-muted-foreground">
                Integração direta com exchanges através de APIs, garantindo execução rápida e confiável das suas ordens.
              </p>
            </div>

            {/* Feature 6 */}
            <div className="bg-card border border-border rounded-2xl p-8 hover:shadow-xl hover:shadow-primary/10 transition-all hover:border-primary/50">
              <div className="bg-primary rounded-lg w-12 h-12 flex items-center justify-center mb-4">
                <Lock className="h-6 w-6 text-primary-foreground" />
              </div>
              <h3 className="text-xl font-bold text-foreground mb-3">Segurança Total</h3>
              <p className="text-muted-foreground">
                Suas chaves de API são criptografadas e armazenadas com segurança. Você mantém total controle sobre seus
                fundos.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section id="como-funciona" className="py-20 bg-card border-y border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-foreground mb-4">Como Funciona</h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">Comece a operar em poucos minutos</p>
          </div>

          <div className="grid md:grid-cols-4 gap-8">
            {/* Step 1 */}
            <div className="text-center">
              <div className="bg-primary text-primary-foreground rounded-full w-16 h-16 flex items-center justify-center text-2xl font-bold mx-auto mb-4 shadow-lg shadow-primary/30">
                1
              </div>
              <h3 className="text-xl font-bold text-foreground mb-3">Conecte sua Exchange</h3>
              <p className="text-muted-foreground">Integre sua conta Deribit através de API keys seguras</p>
            </div>

            {/* Step 2 */}
            <div className="text-center">
              <div className="bg-primary text-primary-foreground rounded-full w-16 h-16 flex items-center justify-center text-2xl font-bold mx-auto mb-4 shadow-lg shadow-primary/30">
                2
              </div>
              <h3 className="text-xl font-bold text-foreground mb-3">Configure Estratégias</h3>
              <p className="text-muted-foreground">Escolha opções e defina parâmetros de risco e rolagem</p>
            </div>

            {/* Step 3 */}
            <div className="text-center">
              <div className="bg-primary text-primary-foreground rounded-full w-16 h-16 flex items-center justify-center text-2xl font-bold mx-auto mb-4 shadow-lg shadow-primary/30">
                3
              </div>
              <h3 className="text-xl font-bold text-foreground mb-3">Ative Automação</h3>
              <p className="text-muted-foreground">Configure regras de rolagem automática ou opere manualmente</p>
            </div>

            {/* Step 4 */}
            <div className="text-center">
              <div className="bg-primary text-primary-foreground rounded-full w-16 h-16 flex items-center justify-center text-2xl font-bold mx-auto mb-4 shadow-lg shadow-primary/30">
                4
              </div>
              <h3 className="text-xl font-bold text-foreground mb-3">Monitore Resultados</h3>
              <p className="text-muted-foreground">Acompanhe lucros, riscos e performance em tempo real</p>
            </div>
          </div>
        </div>
      </section>

      {/* Strategies Section */}
      <section className="py-20 bg-background">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-foreground mb-4">Estratégias Disponíveis</h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Estratégias testadas e otimizadas para o mercado de opções
            </p>
          </div>

          <div className="max-w-3xl mx-auto">
            <div className="bg-card border border-primary/30 rounded-2xl p-8 hover:shadow-xl hover:shadow-primary/20 transition-all">
              <div className="flex items-start gap-4 mb-6">
                <div className="bg-primary rounded-lg w-12 h-12 flex items-center justify-center flex-shrink-0 shadow-lg shadow-primary/30">
                  <TrendingUp className="h-6 w-6 text-primary-foreground" />
                </div>
                <div>
                  <h3 className="text-2xl font-bold text-foreground mb-2">Trava Horizontal (Calendar Spread)</h3>
                  <p className="text-muted-foreground">
                    Estratégia neutra que lucra com a diferença de decay temporal entre opções de diferentes vencimentos
                  </p>
                </div>
              </div>
              <div className="space-y-3">
                <div className="flex items-center gap-3 text-foreground">
                  <div className="w-2 h-2 bg-primary rounded-full"></div>
                  <span>Venda de opção de curto prazo e compra de opção de longo prazo</span>
                </div>
                <div className="flex items-center gap-3 text-foreground">
                  <div className="w-2 h-2 bg-primary rounded-full"></div>
                  <span>Rolagem automática ou manual com múltiplos métodos de execução</span>
                </div>
                <div className="flex items-center gap-3 text-foreground">
                  <div className="w-2 h-2 bg-primary rounded-full"></div>
                  <span>Controle de risco estrutural e limites personalizáveis</span>
                </div>
                <div className="flex items-center gap-3 text-foreground">
                  <div className="w-2 h-2 bg-primary rounded-full"></div>
                  <span>Suporte para execução via combo book ou ordens individuais</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-br from-primary/20 via-primary/10 to-background border-y border-border">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl sm:text-4xl font-bold text-foreground mb-6">
            Pronto para automatizar suas estratégias?
          </h2>
          <p className="text-xl mb-8 text-muted-foreground">
            Junte-se aos traders que já estão otimizando suas operações com OpsBit
          </p>
          <Link
            href="/login"
            className="inline-flex items-center justify-center px-8 py-4 text-lg font-medium text-primary-foreground bg-primary hover:bg-primary/90 rounded-lg transition-colors shadow-lg shadow-primary/30"
          >
            Começar Gratuitamente
            <ArrowRight className="ml-2 h-5 w-5" />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-card border-t border-border py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-3 gap-8">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <div className="bg-primary rounded-lg p-2">
                  <Image src="/logo.png" alt="OpsBit" width={40} height={40} />
                </div>
                <h3 className="text-foreground font-bold text-lg">OpsBit</h3>
              </div>
              <p className="text-sm text-muted-foreground">
                Plataforma de automação para estratégias de opções de Bitcoin
              </p>
            </div>
            <div>
              <h4 className="text-foreground font-semibold mb-4">Links Rápidos</h4>
              <ul className="space-y-2 text-sm">
                <li>
                  <Link href="/login" className="text-muted-foreground hover:text-primary transition-colors">
                    Login
                  </Link>
                </li>
                <li>
                  <Link href="/suporte" className="text-muted-foreground hover:text-primary transition-colors">
                    Suporte
                  </Link>
                </li>
              </ul>
            </div>
            <div>
              <h4 className="text-foreground font-semibold mb-4">Informações</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li>Integração com Deribit</li>
                <li>Segurança de dados</li>
                <li>Suporte 24/7</li>
              </ul>
            </div>
          </div>
          <div className="border-t border-border mt-8 pt-8 text-center text-sm text-muted-foreground">
            <p>&copy; {new Date().getFullYear()} OpsBit. Todos os direitos reservados.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
