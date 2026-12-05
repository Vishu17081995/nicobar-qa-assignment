export function toCents(displayedPrice: string): number {
  const amount = displayedPrice.trim().replace(/^\$\s*/, '');
  if (!/^\d+(?:,\d{3})*\.\d{2}$/.test(amount)) {
    throw new Error(`Invalid USD price displayed: ${JSON.stringify(displayedPrice)}`);
  }
  const cents = Number(amount.replace(/[,.]/g, ''));
  if (!Number.isSafeInteger(cents)) {
    throw new Error(`USD price exceeds safe integer arithmetic: ${displayedPrice}`);
  }
  return cents;
}

export function merchandiseTotalCents(lines: readonly { quantity: number; unitPriceCents: number }[]): number {
  return lines.reduce((total, line) => total + line.quantity * line.unitPriceCents, 0);
}
