// Single place for price maths, used by cart preview and checkout.
const round = (n) => Math.round(n * 100) / 100;

function priceCart(items) {
  const freeAbove = Number(process.env.SHIPPING_FREE_ABOVE || 999);
  const fee = Number(process.env.SHIPPING_FEE || 49);
  const taxRate = Number(process.env.TAX_RATE || 0.18);

  const itemsTotal = round(items.reduce((sum, i) => sum + (i.price ?? i.product.price) * i.qty, 0));
  const shipping = itemsTotal === 0 || itemsTotal >= freeAbove ? 0 : fee;
  const tax = round(itemsTotal * taxRate);
  return { itemsTotal, shipping, tax, grandTotal: round(itemsTotal + shipping + tax) };
}

module.exports = { priceCart };
