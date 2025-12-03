'use client';

import { RotateCcw } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { IOptionOrders } from '@/types/OptionOrders';

interface IProps {
    orders: IOptionOrders[];
    handleRefreshOrders: () => void;
    isLoadingOrders: boolean;
}

export default function Orders({ isLoadingOrders, orders, handleRefreshOrders }: IProps) {

  const getOrderStatusDisplay = (status?: string) => {
    switch (status) {
      case 'FILLED':
        return 'Executado';
      case 'CANCELLED':
        return 'Cancelado';
      case 'PENDING':
        return 'Pendente';
      case 'ERROR':
        return 'Erro';
      default:
        return status || '—';
    }
  };

  const getOrderSideDisplay = (side?: string) => {
    switch (side) {
      case 'BUY':
        return 'Compra';
      case 'SELL':
        return 'Venda';
      default:
        return side || '—';
    }
  };

  const getStatusBadgeVariant = (status?: string) => {
    switch (status) {
      case 'FILLED':
        return 'default';
      case 'CANCELLED':
        return 'secondary';
      case 'PENDING':
        return 'outline';
      case 'ERROR':
        return 'destructive';
      default:
        return 'outline';
    }
  };

  return (
    <Card>
        <CardHeader>
            <div className="flex items-center justify-between">
                <div>
                    <CardTitle>Ordens da Estratégia</CardTitle>
                    <CardDescription>Histórico de ordens executadas para esta estratégia.</CardDescription>
                </div>
                <Button
                    variant="outline"
                    size="sm"
                    onClick={handleRefreshOrders}
                    disabled={isLoadingOrders}
                    className="flex items-center gap-2"
                >
                    <RotateCcw className={`w-4 h-4 ${isLoadingOrders ? 'animate-spin' : ''}`} />
                    {isLoadingOrders ? 'Atualizando...' : 'Atualizar'}
                </Button>
            </div>
        </CardHeader>
        <CardContent>
            {orders.length === 0 && (
                <div className="text-center py-8">
                    <p className="text-muted-foreground">Nenhuma ordem encontrada para esta estratégia.</p>
                </div>
            )}
            {orders.length > 0 && (
                <div className="rounded-md border">
                    <Table>
                        <TableHeader>
                        <TableRow>
                            <TableHead>Instrumento</TableHead>
                            <TableHead>Lado</TableHead>
                            <TableHead>Quantidade</TableHead>
                            <TableHead>Preço Solicitado</TableHead>
                            <TableHead>Preço Executado</TableHead>
                            <TableHead>Quantidade Executada</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead>Roll?</TableHead>
                            <TableHead>Data Execução</TableHead>
                            <TableHead>Criado em</TableHead>
                        </TableRow>
                        </TableHeader>
                        <TableBody>
                        {orders.map((order) => (
                            <TableRow key={order._id}>
                            <TableCell className="font-medium">{order.instrumentName || '—'}</TableCell>
                            <TableCell>
                                <Badge className={`${order.side === 'BUY' ? 'bg-green-500' : 'bg-red-400'} w-full`}>
                                {getOrderSideDisplay(order.side)}
                                </Badge>
                            </TableCell>
                            <TableCell>{order.amount || '—'}</TableCell>
                            {!order.instrumentName?.endsWith('USDT') && (
                                <>
                                <TableCell>{order.priceRequested ? `${order.priceRequested.toFixed(4)} BTC` : '—'}</TableCell>
                                <TableCell>{order.priceExecuted ? `${order.priceExecuted.toFixed(4)} BTC` : '—'}</TableCell>
                                </>
                            )}
                            {order.instrumentName?.endsWith('USDT') && (
                                <>
                                <TableCell>{order.priceRequested ? `${order.priceRequested.toFixed(2)} USD` : '—'}</TableCell>
                                <TableCell>{order.priceExecuted ? `${order.priceExecuted.toFixed(2)} USD` : '—'}</TableCell>
                                </>
                            )}
                            <TableCell>{order.filledAmount || '—'}</TableCell>
                            <TableCell>
                                <Badge
                                variant={
                                    getStatusBadgeVariant(order.status) as 'default' | 'secondary' | 'outline' | 'destructive'
                                }
                                >
                                {getOrderStatusDisplay(order.status)}
                                </Badge>
                            </TableCell>
                            <TableCell>
                                <Badge variant={order.isRoll ? 'default' : 'outline'}>{order.isRoll ? 'Sim' : 'Não'}</Badge>
                            </TableCell>
                            <TableCell>
                                {order.filledAt ? new Date(order.filledAt).toLocaleDateString('pt-BR') : '—'}
                            </TableCell>
                            <TableCell>
                                {order.createdAt ? new Date(order.createdAt).toLocaleDateString('pt-BR') : '—'}
                            </TableCell>
                            </TableRow>
                        ))}
                        </TableBody>
                    </Table>
                </div>
            )}
        </CardContent>
    </Card>
  );
}
