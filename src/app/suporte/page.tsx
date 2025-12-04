'use client';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { BookOpen, ChevronDown, HelpCircle, MessageSquareText, Search } from 'lucide-react';
import * as React from 'react';
import Image from 'next/image';

type FaqItem = {
  id: string;
  category: string;
  question: string;
  answer: string;
};

const CATEGORIES = [
  { id: 'todas', label: 'Todas' },
  { id: 'geral', label: 'Geral' },
  { id: 'conta', label: 'Conta' },
  { id: 'integracoes', label: 'Integrações' },
  { id: 'seguranca', label: 'Segurança' },
  { id: 'pagamentos', label: 'Pagamentos' },
] as const;

const FAQS: FaqItem[] = [
  {
    id: 'q1',
    category: 'geral',
    question: 'O que é a OpsBit?',
    answer:
      'OpsBit é uma plataforma voltada para estratégias com opções de criptomoedas, que oferece ferramentas para análise, simulação e automação de operações em exchanges como a Deribit, Bybit e outras.',
  },
  {
    id: 'q2',
    category: 'conta',
    question: 'Esqueci minha senha. Como recuperar?',
    answer: 'Acesse a página de recuperação de senha e siga as instruções enviadas para o seu e-mail cadastrado.',
  },
  {
    id: 'q3',
    category: 'integracoes',
    question: 'Como conectar uma nova integração?',
    answer:
      "Vá até a página de Integrações, clique em 'Nova Integração' e siga o passo a passo dos tutoriais para autorizar a nova integração com a corretora desejada.",
  },
  {
    id: 'q4',
    category: 'seguranca',
    question: 'Meus dados e chaves de API estão seguros?',
    answer:
      'Sim. Armazenamos credenciais de forma segura e utilizamos boas práticas de segurança e criptografia para proteger suas informações.',
  },
  {
    id: 'q5',
    category: 'pagamentos',
    question: 'Quais são os planos e formas de pagamento?',
    answer:
      'Inicialmente existe o plano padrão para todos os usuários. A forma de pagamento é via lightning network, podendo o usuário enviar os pagamentos utilizando qualquer carteira lighting, como por exemplo wallet of satoshi. Em breve haverão novos planos mais flexíveis de acordo com os parâmetros de cada usuário.',
  },
  {
    id: 'q6',
    category: 'geral',
    question: 'O que é uma trava calendário?',
    answer:
      'Na OpsBit, a trava calendário é uma estratégia que compra uma opção com vencimento mais longo e vende outra com vencimento mais curto, podendo ter strikes diferentes. A plataforma realiza rolagens automáticas para ajustar a posição e maximizar os resultados conforme o mercado se movimenta com o passar do tempo.',
  },
  {
    id: 'q7',
    category: 'seguranca',
    question: 'A OpsBit pode movimentar minhas cryptomoedas?',
    answer:
      'Não. A OpsBit nunca tem acesso aos seus fundos nem pode realizar saques ou transferências de criptomoedas. A conexão com a corretora é feita via API com permissões limitadas, permitindo apenas o envio de ordens de compra e venda de opções de acordo com as estratégias e automações cadastradas na plataforma. Seus ativos permanecem sempre sob custódia da corretora.',
  },
  {
    id: 'q8',
    category: 'geral',
    question: 'Qual o risco das operações?',
    answer:
      'As operações na OpsBit possuem risco máximo definido antes da execução, sempre informado pela estratégia escolhida. Se o cliente mantiver o valor equivalente a esse risco como garantia na corretora, não haverá risco de liquidação, exceto em casos extremos de desvalorização da garantia. Quando a garantia está em USDT ou outra stablecoin, a probabilidade de perda por flash crash é muito baixa, ocorrendo apenas se a stablecoin perdesse a paridade com o dólar.',
  },
  {
    id: 'q9',
    category: 'geral',
    question: 'Posso usar em dispositivos móveis?',
    answer: 'Sim. A plataforma é responsiva e funciona em navegadores de dispositivos móveis.',
  },
];

export default function SuportePage() {
  const [activeCategory, setActiveCategory] = React.useState<string>('todas');
  const [searchQuery, setSearchQuery] = React.useState<string>('');
  const [expandedIds, setExpandedIds] = React.useState<Set<string>>(new Set());

  const toggleExpanded = (id: string) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const filteredFaqs = React.useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return FAQS.filter((item) => {
      const matchesCategory = activeCategory === 'todas' || item.category === activeCategory;
      const matchesQuery = query.length === 0 || `${item.question} ${item.answer}`.toLowerCase().includes(query);
      return matchesCategory && matchesQuery;
    });
  }, [activeCategory, searchQuery]);

  return (
    <div className="flex flex-col gap-6 p-6">
      {/* Header / Hero */}
      <Card>
        <CardHeader>
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-1">
              <CardTitle className="text-2xl">Central de Ajuda</CardTitle>
              <CardDescription>
                Encontre respostas rápidas, tutoriais e formas de contato com o nosso suporte.
              </CardDescription>
            </div>
            <HelpCircle className="w-6 h-6 text-muted-foreground" />
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col md:flex-row items-stretch md:items-end gap-3">
            <div className="flex-1">
              <Label htmlFor="faq-search" className="sr-only">
                Buscar dúvidas frequentes
              </Label>
              <div className="relative">
                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                <Input
                  id="faq-search"
                  placeholder="Busque por palavras-chave..."
                  className="pl-9"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
            </div>
            <div className="flex gap-2">
              <a href="/tutorials">
                <Button variant="outline" className="rounded-[0.5rem]">
                  <BookOpen className="w-4 h-4 mr-2" /> Tutoriais
                </Button>
              </a>
              <a href="/integracoes">
                <Button variant="outline" className="rounded-[0.5rem]">
                  <MessageSquareText className="w-4 h-4 mr-2" /> Integrações
                </Button>
              </a>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_380px] gap-6">
        {/* FAQ List */}
        <Card>
          <CardHeader className="pb-0">
            <CardTitle className="text-lg">Dúvidas frequentes</CardTitle>
            <CardDescription>Filtre por categoria para encontrar mais rápido.</CardDescription>
          </CardHeader>
          <CardContent className="pt-4">
            <Tabs value={activeCategory} onValueChange={setActiveCategory}>
              <TabsList className="bg-muted/50 w-full justify-start overflow-x-auto">
                {CATEGORIES.map((cat) => (
                  <TabsTrigger key={cat.id} value={cat.id} className="hover:bg-black/50 hover:text-white">
                    {cat.label}
                  </TabsTrigger>
                ))}
              </TabsList>

              <TabsContent value={activeCategory} className="mt-4">
                {filteredFaqs.length === 0 ? (
                  <div className="rounded-lg border p-8 text-center text-muted-foreground">
                    Nenhum resultado encontrado. Tente outros termos ou categorias.
                  </div>
                ) : (
                  <div className="flex flex-col divide-y">
                    {filteredFaqs.map((item) => {
                      const isOpen = expandedIds.has(item.id);
                      return (
                        <div key={item.id} className="py-4">
                          <button
                            type="button"
                            aria-expanded={isOpen}
                            onClick={() => toggleExpanded(item.id)}
                            className="w-full text-left flex items-start justify-between gap-4 group"
                          >
                            <div>
                              <p className="font-medium text-foreground">{item.question}</p>
                              <p className="text-xs text-muted-foreground mt-1 capitalize">{item.category}</p>
                            </div>
                            <ChevronDown
                              className={`w-4 h-4 text-muted-foreground transition-transform duration-200 mt-1 ${
                                isOpen ? 'rotate-180' : 'rotate-0'
                              }`}
                            />
                          </button>
                          {isOpen && (
                            <div className="mt-3 text-sm text-muted-foreground leading-relaxed">{item.answer}</div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>

        {/* Contact / Help */}
        <div className="flex flex-col gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Não encontrou o que precisa?</CardTitle>
              <CardDescription>Fale com a nossa equipe de suporte.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {/* <a href="mailto:opsbitclientservices@gmail.com" className="block">
                <Button className="w-full rounded-[0.5rem]">
                  <Mail className="w-4 h-4 mr-2" /> opsbitclientservices@gmail.com
                </Button>
              </a> */}
              <a
                href="https://wa.me/551151981457"
                target="_blank"
              >
                <Button className='w-full flex items-center gap-1 justify-center'>
                  <Image src="/whatsapp-icon.svg" alt="Logo Opsbit" width={25} height={25} />
                  <span>Fale conosco</span>
                </Button>
              </a>
              <Separator />
              <div className="text-sm text-muted-foreground">Preferir começar por conta própria?</div>
              <div className="flex flex-col gap-2">
                <a href="/tutorials" className="flex-1">
                  <Button variant="outline" className="w-full rounded-[0.5rem]">
                    <BookOpen className="w-4 h-4 mr-2" /> Acessar tutoriais
                  </Button>
                </a>
                <a href="/suporte" className="flex-1">
                  <Button variant="outline" className="w-full rounded-[0.5rem] h-auto">
                    <MessageSquareText className="w-4 h-4 mr-2" /> Abrir ticket (em breve)
                  </Button>
                </a>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Guia rápido</CardTitle>
              <CardDescription>Links úteis para começar</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-2">
              <a href="/integracoes">
                <Button variant="outline" className="w-full justify-center rounded-[0.5rem]">
                  <HelpCircle className="w-4 h-4 mr-2" /> Conectar integrações
                </Button>
              </a>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
