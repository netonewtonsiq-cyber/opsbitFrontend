export const FormatPriceToUsdCurrencyString = (price?: number | string | null): string => {
  if (!price) return 'N/A';
  const numeric = typeof price === 'string' ? Number(price) : price;
  if (numeric === undefined || Number.isNaN(numeric)) return 'N/A';
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
  }).format(numeric as number);
};

export const FormatNumberToLocaleString = (value?: number | null): string => {
  if (value === undefined || value === null) return '-';
  return FormatPriceToUsdCurrencyString(value);
};

// Brazilian currency formatting utilities
export const formatToBrazilianCurrency = (value: string): string => {
  // Remove all non-numeric characters
  const numericValue = value.replace(/\D/g, '');

  if (!numericValue) return '';

  // Convert to number and divide by 100 to handle decimal places
  const number = parseFloat(numericValue) / 100;

  // Format with Brazilian locale
  return new Intl.NumberFormat('pt-BR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(number);
};

export const parseBrazilianCurrencyToNumber = (value: string): number => {
  // Remove all non-numeric characters except comma
  const cleanValue = value.split(',')[0].replace(/\./g, '').replace(',', '.');
  return parseFloat(cleanValue) || 0;
};

// Integer currency formatting utilities (no decimals)
export const formatToIntegerCurrency = (value: string): string => {
  // Remove all non-numeric characters
  const numericValue = value.replace(/\D/g, '');

  if (!numericValue) return '';

  // Convert to number
  const number = parseInt(numericValue, 10);

  // Format with Brazilian locale (no decimals)
  return new Intl.NumberFormat('pt-BR').format(number);
};

export const parseIntegerCurrencyToNumber = (value: string): number => {
  // Remove all non-numeric characters
  const cleanValue = value.replace(/\D/g, '');
  return parseInt(cleanValue, 10) || 0;
};

export const FormatBTCToUsdCurrencyString = (value?: number | string | null, btcUsd?: number): string => {
  if (!value) return 'N/A';
  const numeric = typeof value === 'string' ? Number(value) : value;
  if (numeric === undefined || Number.isNaN(numeric)) return 'N/A';
  const formattedValue = numeric * (btcUsd ?? 0);
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
  }).format(formattedValue as number);
};

// Brazilian Real (BRL) currency formatting
export const FormatPriceToBrlCurrencyString = (price?: number | string | null): string => {
  if (!price) return 'N/A';
  const numeric = typeof price === 'string' ? Number(price) : price;
  if (numeric === undefined || Number.isNaN(numeric)) return 'N/A';
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
  }).format(numeric as number);
};
