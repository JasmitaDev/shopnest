const router = require('express').Router();
const { z } = require('zod');
const Cart = require('../models/Cart');
const Product = require('../models/Product');
const { protect } = require('../middleware/auth');
const { ApiError, asyncHandler } = require('../middleware/error');
const { priceCart } = require('../utils/pricing');

router.use(protect);

const getCart = async (userId) => {
  const cart = (await Cart.findOne({ user: userId })) || (await Cart.create({ user: userId, items: [] }));
  await cart.populate('items.product');
  // Drop products that were archived since being added
  cart.items = cart.items.filter((i) => i.product && i.product.isActive);
  return cart;
};

const respond = (res, cart) => res.json({ success: true, cart: { items: cart.items, ...priceCart(cart.items) } });

router.get('/', asyncHandler(async (req, res) => respond(res, await getCart(req.user._id))));

// Add or set quantity: { productId, qty }
router.put('/items', asyncHandler(async (req, res) => {
  const { productId, qty } = z.object({ productId: z.string(), qty: z.number().int().min(0).max(20) }).parse(req.body);
  const product = await Product.findOne({ _id: productId, isActive: true });
  if (!product) throw new ApiError(404, 'Product not found');
  if (qty > product.stock) throw new ApiError(400, `Only ${product.stock} left in stock`);

  const cart = await getCart(req.user._id);
  const existing = cart.items.find((i) => String(i.product._id) === productId);
  if (qty === 0) cart.items = cart.items.filter((i) => String(i.product._id) !== productId);
  else if (existing) existing.qty = qty;
  else cart.items.push({ product: product._id, qty });
  await cart.save();
  await cart.populate('items.product');
  respond(res, cart);
}));

router.delete('/', asyncHandler(async (req, res) => {
  await Cart.updateOne({ user: req.user._id }, { items: [] });
  res.json({ success: true });
}));

module.exports = router;
