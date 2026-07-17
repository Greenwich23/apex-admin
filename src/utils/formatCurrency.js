const formatter = new Intl.NumberFormat("en-NG", {
  style: "currency",
  currency: "NGN",
});

export function formatCurrency(amount) {
  return formatter.format(amount);
}
