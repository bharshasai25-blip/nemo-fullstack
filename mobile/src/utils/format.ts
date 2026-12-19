export function money(value: number | string | null | undefined, currency = 'INR') {
  const amount = Number(value ?? 0);
  try { return new Intl.NumberFormat('en-IN', { style: 'currency', currency, maximumFractionDigits: 0 }).format(Number.isFinite(amount) ? amount : 0); }
  catch { return `${currency} ${Number.isFinite(amount) ? amount.toFixed(0) : '0'}`; }
}
export function percentage(value: number, total: number) { return total > 0 ? Math.round((value / total) * 100) : 0; }
