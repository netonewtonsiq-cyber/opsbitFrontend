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
