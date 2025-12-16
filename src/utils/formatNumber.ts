export function formatNumber(value?: number | null, digits?: number) {
  if (value === undefined || value === null) return '-';
  const maximumFractionDigits = (typeof digits === 'number' && digits >= 0) ? digits : 2;
  return new Intl.NumberFormat('pt-BR', { maximumFractionDigits }).format(value);
}