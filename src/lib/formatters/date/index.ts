export const FormatDateToLocaleString = (dateStr?: string | number): string => {
  if (!dateStr) return 'N/A';
  try {
    return new Date(dateStr).toLocaleDateString('pt-BR');
  } catch {
    return dateStr.toString();
  }
};
