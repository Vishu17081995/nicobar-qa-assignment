export function toCents(displayedPrice: string): number {
  let amount = displayedPrice.trim();
  if (amount.startsWith('$')) {
    amount = amount.slice(1).trimStart();
  }
  // Match the whole amount: digits, optional groups of three, and two decimal digits.
  const usdAmount = /^\d+(?:,\d{3})*\.\d{2}$/;
  if (!usdAmount.test(amount)) {
    throw new Error(`Invalid USD price displayed: ${JSON.stringify(displayedPrice)}`);
  }
  // Removing the separators turns a price like 1,234.56 into 123456 cents.
  const amountWithoutCommas = amount.replaceAll(',', '');
  const amountInCents = amountWithoutCommas.replace('.', '');
  const cents = Number(amountInCents);
  if (!Number.isSafeInteger(cents)) {
    throw new Error(`USD price exceeds safe integer arithmetic: ${displayedPrice}`);
  }
  return cents;
}

// Use this subtotal as the starting amount for future discount checks.
export function merchandiseTotalCents(products: { quantity: number; unitPriceCents: number }[]): number {
  let totalCents = 0;
  for (let index = 0; index < products.length; index++) {
    const product = products[index];
    totalCents += product.quantity * product.unitPriceCents;
  }
  return totalCents;
}
