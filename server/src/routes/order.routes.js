const router = require('express').Router();
const crypto = require('crypto');
const { z } = require('zod');
const Order = require('../models/Order');
const Cart = require('../models/Cart');
const Product = require('../models/Product');
const { protect, adminOnly } = require('../middleware/auth');
const { ApiError, asyncHandler } = require('../middleware/error');
const { priceCart } = require('../utils/pricing');

router.use(protect);

const addressSchema = z.object({
  fullName: z.string().min(2),
  phone: z.string().regex(/^[0-9]{10}$/, 'Phone must be 10 digits'),
  line1: z.string().min(5),
  city: z.string().min(2),
  state: z.string().min(2),
  pincode: z.string().regex(/^[0-9]{6}$/, 'Pincode must be 6 digits'),
});

// Checkout: turns the cart into an order and reserves stock atomically per item.
router.post('/', asyncHandler(async (req, res) => {
  const shippingAddress = addressSchema.parse(req.body.shippingAddress || {});
  const cart = await Cart.findOne({ user: req.user._id }).populate('items.product');
  const items = (cart?.items || []).filter((i) => i.product && i.product.isActive);
  if (!items.length) throw new ApiError(400, 'Cart is empty');

  const reserved = [];
  try {
    for (const i of items) {
      // Conditional update = no overselling even with concurrent checkouts
      const ok = await Product.updateOne({ _id: i.product._id, stock: { $gte: i.qty } }, { $inc: { stock: -i.qty } });
      if (!ok.modifiedCount) throw new ApiError(409, `${i.product.name} is out of stock`);
      reserved.push(i);
    }
  } catch (err) {
    // Roll back anything already reserved
    await Promise.all(reserved.map((i) => Product.updateOne({ _id: i.product._id }, { $inc: { stock: i.qty } })));
    throw err;
  }

  const snapshot = items.map((i) => ({
    product: i.product._id, name: i.product.name, image: i.product.image, price: i.product.price, qty: i.qty,
  }));
  const order = await Order.create({ user: req.user._id, items: snapshot, shippingAddress, ...priceCart(snapshot) });
  cart.items = [];
  await cart.save();
  res.status(201).json({ success: true, order });
}));

router.get('/mine', asyncHandler(async (req, res) => {
  res.json({ success: true, orders: await Order.find({ user: req.user._id }).sort('-createdAt') });
}));

// Admin: all orders with optional status filter + revenue summary
router.get('/', adminOnly, asyncHandler(async (req, res) => {
  const filter = req.query.status ? { status: req.query.status } : {};
  const [orders, summary] = await Promise.all([
    Order.find(filter).populate('user', 'name email').sort('-createdAt').limit(200),
    Order.aggregate([
      { $match: { status: { $in: ['paid', 'shipped', 'delivered'] } } },
      { $group: { _id: null, revenue: { $sum: '$grandTotal' }, orders: { $sum: 1 } } },
    ]),
  ]);
  res.json({ success: true, orders, summary: summary[0] || { revenue: 0, orders: 0 } });
}));

const loadOwnOrder = asyncHandler(async (req, res, next) => {
  const order = await Order.findById(req.params.id);
  if (!order) throw new ApiError(404, 'Order not found');
  if (String(order.user) !== String(req.user._id) && req.user.role !== 'admin') throw new ApiError(403, 'Not your order');
  req.order = order;
  next();
});

router.get('/:id', loadOwnOrder, (req, res) => res.json({ success: true, order: req.order }));

// Mock payment. Replace with Razorpay/Stripe webhook verification in production.
router.post('/:id/pay', loadOwnOrder, asyncHandler(async (req, res) => {
  if (req.order.status !== 'pending') throw new ApiError(400, `Order is already ${req.order.status}`);
  req.order.status = 'paid';
  req.order.paidAt = new Date();
  req.order.paymentRef = `MOCK-${crypto.randomBytes(6).toString('hex').toUpperCase()}`;
  await req.order.save();
  res.json({ success: true, order: req.order });
}));

router.post('/:id/cancel', loadOwnOrder, asyncHandler(async (req, res) => {
  if (!['pending', 'paid'].includes(req.order.status)) throw new ApiError(400, 'Order can no longer be cancelled');
  req.order.status = 'cancelled';
  await req.order.save();
  await Promise.all(req.order.items.map((i) => Product.updateOne({ _id: i.product }, { $inc: { stock: i.qty } })));
  res.json({ success: true, order: req.order });
}));

const FLOW = { pending: ['paid', 'cancelled'], paid: ['shipped', 'cancelled'], shipped: ['delivered'], delivered: [], cancelled: [] };

router.patch('/:id/status', adminOnly, asyncHandler(async (req, res) => {
  const { status } = z.object({ status: z.enum(Order.STATUSES) }).parse(req.body);
  const order = await Order.findById(req.params.id);
  if (!order) throw new ApiError(404, 'Order not found');
  if (!FLOW[order.status].includes(status)) throw new ApiError(400, `Cannot move from ${order.status} to ${status}`);
  if (status === 'cancelled') {
    await Promise.all(order.items.map((i) => Product.updateOne({ _id: i.product }, { $inc: { stock: i.qty } })));
  }
  order.status = status;
  if (status === 'paid') order.paidAt = new Date();
  await order.save();
  res.json({ success: true, order });
}));

module.exports = router;
