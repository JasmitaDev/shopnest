const mongoose = require('mongoose');

const STATUSES = ['pending', 'paid', 'shipped', 'delivered', 'cancelled'];

const orderSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    // Snapshot of product data at purchase time, so later price edits don't change old orders
    items: [
      {
        _id: false,
        product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
        name: String,
        image: String,
        price: Number,
        qty: Number,
      },
    ],
    shippingAddress: {
      fullName: String,
      phone: String,
      line1: String,
      city: String,
      state: String,
      pincode: String,
    },
    itemsTotal: Number,
    shipping: Number,
    tax: Number,
    grandTotal: Number,
    status: { type: String, enum: STATUSES, default: 'pending' },
    paidAt: Date,
    paymentRef: String,
  },
  { timestamps: true }
);

module.exports = mongoose.model('Order', orderSchema);
module.exports.STATUSES = STATUSES;
