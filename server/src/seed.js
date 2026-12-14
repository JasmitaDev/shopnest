require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');
const Product = require('./models/Product');
const Cart = require('./models/Cart');
const Order = require('./models/Order');

const products = [
  ['Wireless Earbuds Pro', 'Electronics', 2499, 3999, 40, 'photo-1590658268037-6bf12165a8df'],
  ['Mechanical Keyboard', 'Electronics', 3299, 4499, 25, 'photo-1587829741301-dc798b83add3'],
  ['Smart Watch S2', 'Electronics', 4999, 6999, 15, 'photo-1523275335684-37898b6baf30'],
  ['Cotton Crew T-Shirt', 'Fashion', 499, 799, 120, 'photo-1521572163474-6864f9cf17ab'],
  ['Running Shoes', 'Fashion', 2199, 2999, 30, 'photo-1542291026-7eec264c27ff'],
  ['Canvas Backpack', 'Fashion', 1299, 1799, 50, 'photo-1553062407-98eeb64c6a62'],
  ['Ceramic Coffee Mug', 'Home', 349, 499, 200, 'photo-1514228742587-6b1558fcca3d'],
  ['Desk Lamp LED', 'Home', 899, 1299, 60, 'photo-1507473885765-e6ed057f782c'],
];

(async () => {
  await mongoose.connect(process.env.MONGO_URI);
  await Promise.all([User.deleteMany(), Product.deleteMany(), Cart.deleteMany(), Order.deleteMany()]);
  await User.create([
    { name: 'Admin', email: 'admin@shopnest.dev', password: 'admin123', role: 'admin' },
    { name: 'Demo Customer', email: 'demo@shopnest.dev', password: 'demo123' },
  ]);
  await Product.create(
    products.map(([name, category, price, mrp, stock, img]) => ({
      name, category, price, mrp, stock,
      slug: name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      description: `${name} - quality ${category.toLowerCase()} product for everyday use.`,
      image: `https://images.unsplash.com/${img}?w=600&q=70`,
    }))
  );
  console.log('Seeded. Admin: admin@shopnest.dev / admin123 | Customer: demo@shopnest.dev / demo123');
  await mongoose.disconnect();
})();
