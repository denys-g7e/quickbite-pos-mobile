export function formatCurrency(amount: number, currency = 'Bs.'): string {
  return `${currency} ${amount.toFixed(2)}`
}

export function validateNIT(nit: string): { valid: boolean; error?: string } {
  if (!nit || nit === '0') return { valid: true }
  if (nit.length < 6) return { valid: false, error: 'NIT debe tener al menos 6 dígitos' }
  return { valid: true }
}
