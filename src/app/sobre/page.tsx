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
            {/* Bitcoin Logo */}
            <div className="flex justify-center mb-8">
              <div className="relative">
                <div className="absolute inset-0 bg-primary/20 rounded-full blur-3xl"></div>
                <div className="relative bg-gradient-to-br from-orange-500 to-yellow-500 rounded-full p-1 shadow-2xl">
                  <div className="bg-background rounded-full p-6">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      viewBox="0 0 32 32"
                      className="w-24 h-24 sm:w-32 sm:h-32"
                      fill="currentColor"
                    >
                      <g fill="none" fillRule="evenodd">
                        <circle cx="16" cy="16" r="16" fill="#F7931A" />
                        <path
                          fill="#FFF"
                          fillRule="nonzero"
                          d="M23.189 14.02c.314-2.096-1.283-3.223-3.465-3.975l.708-2.84-1.728-.43-.69 2.765c-.454-.114-.92-.22-1.385-.326l.695-2.783L15.596 6l-.708 2.839c-.376-.086-.746-.17-1.104-.26l.002-.009-2.384-.595-.46 1.846s1.283.294 1.256.312c.7.175.826.638.805 1.006l-.806 3.235c.048.012.11.03.18.057l-.183-.045-1.13 4.532c-.086.212-.303.531-.793.41.018.025-1.256-.313-1.256-.313l-.858 1.978 2.25.561c.418.105.828.215 1.231.318l-.715 2.872 1.727.43.708-2.84c.472.127.93.245 1.378.357l-.706 2.828 1.728.43.715-2.866c2.948.558 5.164.333 6.097-2.333.752-2.146-.037-3.385-1.588-4.192 1.13-.26 1.98-1.003 2.207-2.538zm-3.95 5.538c-.533 2.147-4.148.986-5.32.695l.95-3.805c1.172.293 4.929.872 4.37 3.11zm.535-5.569c-.487 1.953-3.495.96-4.47.717l.86-3.45c.975.243 4.118.696 3.61 2.733z"
                        />
                      </g>
                    </svg>
                  </div>
                </div>
              </div>
            </div>

            <h1 className="text-4xl sm:text-6xl font-bold text-foreground mb-6">
              OpsBit
              <span className="block text-primary mt-2">Estratégias de Opções Automatizadas</span>
            </h1>
            <p className="text-xl sm:text-2xl text-muted-foreground mb-8 max-w-3xl mx-auto">
              Automatize suas operações de opções de Bitcoin com estratégias avançadas e rolagem inteligente
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                href="/login"
                className="inline-flex items-center justify-center px-8 py-4 text-lg font-medium text-primary-foreground bg-primary hover:bg-primary/90 rounded-lg transition-colors shadow-lg shadow-primary/20"
              >
                Começar Agora
                <ArrowRight className="ml-2 h-5 w-5" />
              </Link>
              <a
                href="#como-funciona"
                className="inline-flex items-center justify-center px-8 py-4 text-lg font-medium text-foreground bg-card hover:bg-card/80 rounded-lg transition-colors border border-border"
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
