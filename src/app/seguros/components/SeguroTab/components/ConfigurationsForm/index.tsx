'use client';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Slider } from '@/components/ui/slider';
import { formatToIntegerCurrency, parseIntegerCurrencyToNumber } from '@/lib/formatters/currency';
import { useUserStore } from '@/store';
import { PlusIcon, SparklesIcon, TrashIcon } from 'lucide-react';
import { useEffect, useState } from 'react';

export enum ModeEnum {
  COIN_M_ALAVANCAGEM = 'coin-m-alavancagem',
  COIN_M_ORDENS = 'coin-m-ordens',
  USD_M_ORDENS = 'usd-m-ordens',
  LIQUIDACAO_GARANTIA = 'liquidacao-garantia',
}

export default function ConfigurationsForm({
  values,
  onChange,
  handleRefreshBestInsurances = () => {},
  isRefreshingBest = false,
  addOrder,
  removeOrder,
  updateOrder,
}: {
  values: {
    totalGuarantees: number;
    ordersCount: number;
    priceIntervalUsd: number;
    initialPriceUsd: number;
    orderPrice: number;
    mode: ModeEnum;
    protectionPercent: number;
    orders: Array<{
      amountUsd: number;
      priceUsd: number;
    }>;
    liquidationPrice?: number;
  };
  onChange: (values: {
    totalGuarantees: number;
    ordersCount: number;
    priceIntervalUsd: number;
    initialPriceUsd: number;
    orderPrice: number;
    mode: ModeEnum;
    protectionPercent: number;
    orders: Array<{
      amountUsd: number;
      priceUsd: number;
    }>;
    liquidationPrice?: number;
  }) => void;
  handleRefreshBestInsurances: () => void;
  isRefreshingBest: boolean;
  addOrder: () => void;
  removeOrder: (index: number) => void;
  updateOrder: (index: number, field: 'amountUsd' | 'priceUsd', value: number) => void;
}) {
  const {
    totalGuarantees,
    ordersCount,
    priceIntervalUsd,
    initialPriceUsd,
    orderPrice,
    mode,
    protectionPercent,
    orders,
    liquidationPrice,
  } = values;

  const userStore = useUserStore();
  const currentUserId = userStore?.user?._id ?? userStore?.user?._id ?? null;
  const isPrivilegedUser = String(currentUserId) === '68bf7ecfb5af2eae18ebed68';


  // Formatted display values state
  const [formattedTotalGuarantees, setFormattedTotalGuarantees] = useState('');
  const [formattedOrderPrice, setFormattedOrderPrice] = useState('');
  const [formattedInitialPriceUsd, setFormattedInitialPriceUsd] = useState('');
  const [formattedPriceIntervalUsd, setFormattedPriceIntervalUsd] = useState('');
  const [formattedOrdersCount, setFormattedOrdersCount] = useState('');
  const [formattedOrdersAmounts, setFormattedOrdersAmounts] = useState<string[]>([]);
  const [formattedOrdersPrices, setFormattedOrdersPrices] = useState<string[]>([]);
  const [formattedLiquidationPriceUsd, setFormattedLiquidationPriceUsd] = useState('');

  // Update formatted values when props change
  useEffect(() => {
    setFormattedTotalGuarantees(totalGuarantees > 0 ? formatToIntegerCurrency(totalGuarantees.toString()) : '');
    setFormattedOrderPrice(orderPrice > 0 ? formatToIntegerCurrency(orderPrice.toString()) : '');
    setFormattedInitialPriceUsd(initialPriceUsd > 0 ? formatToIntegerCurrency(initialPriceUsd.toString()) : '');
    setFormattedPriceIntervalUsd(priceIntervalUsd > 0 ? formatToIntegerCurrency(priceIntervalUsd.toString()) : '');
    setFormattedOrdersCount(ordersCount > 0 ? formatToIntegerCurrency(ordersCount.toString()) : '');
    setFormattedOrdersAmounts(
      orders.map((order) => (order.amountUsd > 0 ? formatToIntegerCurrency(order.amountUsd.toString()) : '')),
    );
    setFormattedOrdersPrices(
      orders.map((order) => (order.priceUsd > 0 ? formatToIntegerCurrency(order.priceUsd.toString()) : '')),
    );
    setFormattedLiquidationPriceUsd(
      liquidationPrice && liquidationPrice > 0 ? formatToIntegerCurrency(liquidationPrice.toString()) : '',
    );
  }, [totalGuarantees, orderPrice, initialPriceUsd, priceIntervalUsd, ordersCount, orders]);

  // Helper functions for handling currency input changes
  const handleCurrencyChange = (
    value: string,
    setFormatted: (value: string) => void,
    updateField: (numericValue: number) => void,
  ) => {
    const formatted = formatToIntegerCurrency(value);
    setFormatted(formatted);
    const numericValue = parseIntegerCurrencyToNumber(formatted);
    updateField(numericValue);
  };

  const handleOrderCurrencyChange = (orderIndex: number, field: 'amountUsd' | 'priceUsd', value: string) => {
    const formatted = formatToIntegerCurrency(value);
    const numericValue = parseIntegerCurrencyToNumber(formatted);

    if (field === 'amountUsd') {
      const newFormattedAmounts = [...formattedOrdersAmounts];
      newFormattedAmounts[orderIndex] = formatted;
      setFormattedOrdersAmounts(newFormattedAmounts);
    } else {
      const newFormattedPrices = [...formattedOrdersPrices];
      newFormattedPrices[orderIndex] = formatted;
      setFormattedOrdersPrices(newFormattedPrices);
    }

    updateOrder(orderIndex, field, numericValue);
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex flex-col lg:flex-row gap-4 items-start justify-between">
            <CardTitle className="text-lg font-medium">Configuração de Liquidação</CardTitle>
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <div className="space-y-1">
                  <Label className="text-sm font-medium">Modo de Operação</Label>
                  <p className="text-xs text-muted-foreground">Selecione o tipo de operação</p>
                </div>
                <Select
                  value={mode}
                  onValueChange={(value: ModeEnum) => onChange({ ...values, mode: value })}
                >
                  <SelectTrigger className="w-[150px]">
                    <SelectValue placeholder="Selecione o modo" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value={ModeEnum.COIN_M_ALAVANCAGEM}>Coin-M (Alavancagem)</SelectItem>
                    <SelectItem value={ModeEnum.COIN_M_ORDENS}>Coin-M (Ordens)</SelectItem>
                    {isPrivilegedUser && <SelectItem value={ModeEnum.USD_M_ORDENS}>USD-M (Ordens)</SelectItem>}
                    {isPrivilegedUser && <SelectItem value={ModeEnum.LIQUIDACAO_GARANTIA}>Liquidação / Garantia</SelectItem>}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Alavancagem Mode Fields */}
          {mode === ModeEnum.COIN_M_ALAVANCAGEM && (
            <>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="orders-count-alav">Quantidade de ordens</Label>
                  <Input
                    id="orders-count-alav"
                    type="text"
                    inputMode="numeric"
                    placeholder="Ex: 5"
                    value={formattedOrdersCount}
                    onChange={(e) =>
                      handleCurrencyChange(e.target.value, setFormattedOrdersCount, (numericValue) =>
                        onChange({ ...values, ordersCount: numericValue }),
                      )
                    }
                    className="bg-muted/20"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="total-sats-alav">
                    Valor total de garantias
                    <span className="text-xs text-muted-foreground"> (sats)</span>
                  </Label>
                  <div className="relative">
                    <Input
                      id="total-sats-alav"
                      type="text"
                      inputMode="numeric"
                      placeholder="Ex: 1.000"
                      value={formattedTotalGuarantees}
                      onChange={(e) =>
                        handleCurrencyChange(e.target.value, setFormattedTotalGuarantees, (numericValue) =>
                          onChange({ ...values, totalGuarantees: numericValue }),
                        )
                      }
                      className="bg-muted/20 pr-12"
                    />
                    <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">
                      sats
                    </span>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="price-interval-alav">
                    Intervalo de preço
                    <span className="text-xs text-muted-foreground"> ($)</span>
                  </Label>
                  <div className="relative">
                    <Input
                      id="price-interval-alav"
                      type="text"
                      inputMode="numeric"
                      placeholder="Ex: 100"
                      value={formattedPriceIntervalUsd}
                      onChange={(e) =>
                        handleCurrencyChange(e.target.value, setFormattedPriceIntervalUsd, (numericValue) =>
                          onChange({ ...values, priceIntervalUsd: numericValue }),
                        )
                      }
                      className="bg-muted/20 pr-12"
                    />
                    <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">
                      USD
                    </span>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="order-price-alav">
                    Preço da ordem
                    <span className="text-xs text-muted-foreground"> ($)</span>
                  </Label>
                  <div className="relative">
                    <Input
                      id="order-price-alav"
                      type="text"
                      inputMode="numeric"
                      placeholder="Ex: 85.000"
                      value={formattedOrderPrice}
                      onChange={(e) =>
                        handleCurrencyChange(e.target.value, setFormattedOrderPrice, (numericValue) =>
                          onChange({ ...values, orderPrice: numericValue }),
                        )
                      }
                      className="bg-muted/20 pr-12"
                    />
                    <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">
                      USD
                    </span>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="initial-price-alav">
                      Preço inicial das ordens
                      <span className="text-xs text-muted-foreground"> ($)</span>
                    </Label>
                    <div className="relative">
                      <Input
                        id="initial-price-alav"
                        type="text"
                        inputMode="numeric"
                        placeholder="Ex: 85.000"
                        value={formattedInitialPriceUsd}
                        onChange={(e) =>
                          handleCurrencyChange(e.target.value, setFormattedInitialPriceUsd, (numericValue) =>
                            onChange({ ...values, initialPriceUsd: numericValue }),
                          )
                        }
                        className="bg-muted/20 pr-12"
                      />
                      <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">
                        USD
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </>
          )}

          {/* Ordens Mode Fields */}
          {mode === ModeEnum.COIN_M_ORDENS && (
            <>
              <div className="space-y-2">
                <Label htmlFor="total-sats-ordens">
                  Valor total de garantias
                  <span className="text-xs text-muted-foreground"> (sats)</span>
                </Label>
                <div className="relative">
                  <Input
                    id="total-sats-ordens"
                    type="text"
                    inputMode="numeric"
                    placeholder="Ex: 1.000"
                    value={formattedTotalGuarantees}
                    onChange={(e) =>
                      handleCurrencyChange(e.target.value, setFormattedTotalGuarantees, (numericValue) =>
                        onChange({ ...values, totalGuarantees: numericValue }),
                      )
                    }
                    className="bg-muted/20 pr-12"
                  />
                  <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">
                    sats
                  </span>
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <Label className="text-sm font-medium">Ordens</Label>
                  <Button type="button" variant="outline" size="sm" onClick={addOrder} className="h-8">
                    <PlusIcon className="w-4 h-4 mr-1" />
                    Adicionar Ordem
                  </Button>
                </div>

                {orders.length === 0 ? (
                  <div className="text-center text-muted-foreground py-4 border border-dashed rounded-md">
                    Nenhuma ordem adicionada. Clique em &quot;Adicionar Ordem&quot; para começar.
                  </div>
                ) : (
                  <div className="space-y-3">
                    {orders.map((order, index) => (
                      <div key={index} className="grid grid-cols-12 gap-3 items-end p-3 border rounded-md bg-muted/20">
                        <div className="col-span-1 flex items-end pb-2">
                          <div className="flex h-10 w-10 items-center justify-center rounded-md border border-primary/10 text-md text-white font-bold">
                            #{index + 1}
                          </div>
                        </div>
                        <div className="col-span-5 space-y-2">
                          <Label htmlFor={`amount-${index}`}>
                            Quantidade em USD
                            <span className="text-xs text-muted-foreground"> ($)</span>
                          </Label>
                          <div className="relative">
                            <Input
                              id={`amount-${index}`}
                              type="text"
                              inputMode="numeric"
                              placeholder="Ex: 1.000"
                              value={formattedOrdersAmounts[index] || ''}
                              onChange={(e) => handleOrderCurrencyChange(index, 'amountUsd', e.target.value)}
                              className="pr-12"
                            />
                            <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">
                              USD
                            </span>
                          </div>
                        </div>

                        <div className="col-span-4 space-y-2">
                          <Label htmlFor={`price-${index}`}>
                            Preço da ordem
                            <span className="text-xs text-muted-foreground"> ($)</span>
                          </Label>
                          <div className="relative">
                            <Input
                              id={`price-${index}`}
                              type="text"
                              inputMode="numeric"
                              placeholder="Ex: 85.000"
                              value={formattedOrdersPrices[index] || ''}
                              onChange={(e) => handleOrderCurrencyChange(index, 'priceUsd', e.target.value)}
                              className="pr-12"
                            />
                            <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">
                              USD
                            </span>
                          </div>
                        </div>

                        <div className="col-span-2 flex justify-end">
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => removeOrder(index)}
                            className="h-9 text-destructive hover:text-destructive"
                          >
                            <TrashIcon className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </>
          )}

          {/* Ordens Mode Fields */}
          {mode === ModeEnum.USD_M_ORDENS && (
            <>
              <div className="space-y-2">
                <Label htmlFor="total-sats-ordens">
                  Valor total de garantias
                  <span className="text-xs text-muted-foreground"> (usd)</span>
                </Label>
                <div className="relative">
                  <Input
                    id="total-sats-ordens"
                    type="text"
                    inputMode="numeric"
                    placeholder="Ex: 1.000"
                    value={formattedTotalGuarantees}
                    onChange={(e) =>
                      handleCurrencyChange(e.target.value, setFormattedTotalGuarantees, (numericValue) =>
                        onChange({ ...values, totalGuarantees: numericValue }),
                      )
                    }
                    className="bg-muted/20 pr-12"
                  />
                  <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">
                    usd
                  </span>
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <Label className="text-sm font-medium">Ordens</Label>
                  <Button type="button" variant="outline" size="sm" onClick={addOrder} className="h-8">
                    <PlusIcon className="w-4 h-4 mr-1" />
                    Adicionar Ordem
                  </Button>
                </div>

                {orders.length === 0 ? (
                  <div className="text-center text-muted-foreground py-4 border border-dashed rounded-md">
                    Nenhuma ordem adicionada. Clique em &quot;Adicionar Ordem&quot; para começar.
                  </div>
                ) : (
                  <div className="space-y-3">
                    {orders.map((order, index) => (
                      <div key={index} className="grid grid-cols-12 gap-3 items-end p-3 border rounded-md bg-muted/20">
                        <div className="col-span-1 flex items-end pb-2">
                          <div className="flex h-10 w-10 items-center justify-center rounded-md border border-primary/10 text-md text-white font-bold">
                            #{index + 1}
                          </div>
                        </div>
                        <div className="col-span-5 space-y-2">
                          <Label htmlFor={`amount-${index}`}>
                            Quantidade em USD
                            <span className="text-xs text-muted-foreground"> ($)</span>
                          </Label>
                          <div className="relative">
                            <Input
                              id={`amount-${index}`}
                              type="text"
                              inputMode="numeric"
                              placeholder="Ex: 1.000"
                              value={formattedOrdersAmounts[index] || ''}
                              onChange={(e) => handleOrderCurrencyChange(index, 'amountUsd', e.target.value)}
                              className="pr-12"
                            />
                            <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">
                              USD
                            </span>
                          </div>
                        </div>

                        <div className="col-span-4 space-y-2">
                          <Label htmlFor={`price-${index}`}>
                            Preço da ordem
                            <span className="text-xs text-muted-foreground"> ($)</span>
                          </Label>
                          <div className="relative">
                            <Input
                              id={`price-${index}`}
                              type="text"
                              inputMode="numeric"
                              placeholder="Ex: 85.000"
                              value={formattedOrdersPrices[index] || ''}
                              onChange={(e) => handleOrderCurrencyChange(index, 'priceUsd', e.target.value)}
                              className="pr-12"
                            />
                            <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">
                              USD
                            </span>
                          </div>
                        </div>

                        <div className="col-span-2 flex justify-end">
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => removeOrder(index)}
                            className="h-9 text-destructive hover:text-destructive"
                          >
                            <TrashIcon className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </>
          )}

          {/* Ordens Mode Fields */}
          {mode === ModeEnum.LIQUIDACAO_GARANTIA && (
            <>
              <div className="space-y-2">
                <Label htmlFor="total-sats-ordens">
                  Valor total de garantias
                  <span className="text-xs text-muted-foreground"> (sats)</span>
                </Label>
                <div className="relative">
                  <Input
                    id="total-sats-ordens"
                    type="text"
                    inputMode="numeric"
                    placeholder="Ex: 1.000"
                    value={formattedTotalGuarantees}
                    onChange={(e) =>
                      handleCurrencyChange(e.target.value, setFormattedTotalGuarantees, (numericValue) =>
                        onChange({ ...values, totalGuarantees: numericValue }),
                      )
                    }
                    className="bg-muted/20 pr-12"
                  />
                  <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">
                    sats
                  </span>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="liquidation-price">
                  Preço de liquidação
                  <span className="text-xs text-muted-foreground"> (usd)</span>
                </Label>
                <div className="relative">
                  <Input
                    id="liquidation-price"
                    type="text"
                    inputMode="numeric"
                    placeholder="Ex: 1.000"
                    value={formattedLiquidationPriceUsd}
                    onChange={(e) =>
                      handleCurrencyChange(e.target.value, setFormattedLiquidationPriceUsd, (numericValue) =>
                        onChange({ ...values, liquidationPrice: numericValue }),
                      )
                    }
                    className="bg-muted/20 pr-12"
                  />
                  <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">
                    usd
                  </span>
                </div>
              </div>
            </>
          )}

          <div className="flex flex-col lg:flex-row gap-4 items-center justify-between">
            <div className="w-full">
              <div className="text-xs text-muted-foreground">Percentual de proteção (%)</div>
              <div className="mt-2">
                <div className="flex items-center gap-3">
                  <div className="flex-1">
                    <Slider
                      min={0}
                      max={100}
                      step={1}
                      value={[protectionPercent]}
                      onValueChange={(v) => onChange({ ...values, protectionPercent: Number(v?.[0] ?? 0) })}
                      aria-label="Percentual de proteção"
                    />
                  </div>
                  <span className="text-xs w-10 text-right">{protectionPercent}%</span>
                </div>
              </div>
            </div>
            <div className="flex justify-end">
              <Button
                onClick={handleRefreshBestInsurances}
                disabled={isRefreshingBest}
                aria-label="Atualizar melhores opções"
                title="Atualizar melhores opções"
              >
                <SparklesIcon className={`w-4 h-4 mr-2 ${isRefreshingBest ? 'animate-spin' : ''}`} />
                Analisar
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
