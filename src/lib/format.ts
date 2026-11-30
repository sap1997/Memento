const inrFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

/** Formats an integer amount of paise as whole rupees, e.g. 9900 → "₹99". */
export function formatPaise(paise: number): string {
  if (!Number.isInteger(paise) || paise < 0) {
    throw new RangeError(`Invalid paise amount: ${paise}`);
  }
  return inrFormatter.format(paise / 100);
}

const groupFormatter = new Intl.NumberFormat("en-IN");

export function formatCount(value: number): string {
  return groupFormatter.format(value);
}
