export function formatPrice(priceClp, priceUsd, currency) {
  if (currency === 'USD') {
    return `$${Number(priceUsd).toFixed(2)} USD`;
  }
  return `$${Number(priceClp).toLocaleString('es-CL')} CLP`;
}
