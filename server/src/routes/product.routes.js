const router = require('express').Router();
const { z } = require('zod');
const Product = require('../models/Product');
const { protect, adminOnly } = require('../middleware/auth');
const { ApiError, asyncHandler } = require('../middleware/error');

const SORTS = { newest: '-createdAt', price_asc: 'price', price_desc: '-price', name: 'name' };

const slugify = (s) => s.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const productSchema = z.object({
  name: z.string().min(2),
  description: z.string().optional(),
  category: z.string().min(2),
  price: z.number().nonnegative(),
  mrp: z.number().nonnegative().optional(),
  stock: z.number().int().nonnegative(),
  image: z.string().url().or(z.literal('')).optional(),
  isActive: z.boolean().optional(),
});

// GET /api/products?q=&category=&minPrice=&maxPrice=&sort=&page=&limit=
router.get(
  '/',
  asyncHandler(async (req, res) => {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(48, parseInt(req.query.limit, 10) || 12);
    const filter = { isActive: true };
    if (req.query.q) filter.name = { $regex: escapeRegex(req.query.q), $options: 'i' };
    if (req.query.category) filter.category = req.query.category;
    if (req.query.minPrice || req.query.maxPrice) {
      filter.price = {};
      if (req.query.minPrice) filter.price.$gte = Number(req.query.minPrice);
      if (req.query.maxPrice) filter.price.$lte = Number(req.query.maxPrice);
    }

    const [products, total, categories] = await Promise.all([
      Product.find(filter)
        .sort(SORTS[req.query.sort] || SORTS.newest)
        .skip((page - 1) * limit)
        .limit(limit),
      Product.countDocuments(filter),
      Product.distinct('category', { isActive: true }),
    ]);

    res.json({ success: true, products, categories, page, pages: Math.ceil(total / limit) || 1, total });
  })
);

// Admin: every product including inactive
router.get('/admin/all', protect, adminOnly, asyncHandler(async (req, res) => {
  res.json({ success: true, products: await Product.find().sort('-createdAt') });
}));

router.get('/:slug', asyncHandler(async (req, res) => {
  const product = await Product.findOne({ slug: req.params.slug, isActive: true });
  if (!product) throw new ApiError(404, 'Product not found');
  res.json({ success: true, product });
}));

router.post('/', protect, adminOnly, asyncHandler(async (req, res) => {
  const data = productSchema.parse(req.body);
  const product = await Product.create({ ...data, slug: `${slugify(data.name)}-${Date.now().toString(36)}` });
  res.status(201).json({ success: true, product });
}));

router.patch('/:id', protect, adminOnly, asyncHandler(async (req, res) => {
  const data = productSchema.partial().parse(req.body);
  const product = await Product.findByIdAndUpdate(req.params.id, data, { new: true, runValidators: true });
  if (!product) throw new ApiError(404, 'Product not found');
  res.json({ success: true, product });
}));

// Soft delete so past orders still resolve
router.delete('/:id', protect, adminOnly, asyncHandler(async (req, res) => {
  const product = await Product.findByIdAndUpdate(req.params.id, { isActive: false }, { new: true });
  if (!product) throw new ApiError(404, 'Product not found');
  res.json({ success: true, message: 'Product archived' });
}));

module.exports = router;
