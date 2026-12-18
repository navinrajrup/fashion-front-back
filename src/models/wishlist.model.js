const mongoose = require('mongoose');

const wishlistItemSchema = new mongoose.Schema({
  productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
  variantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Variant', default: null },
  notifyOnPriceDrop: { type: Boolean, default: false },
  notifyOnBackInStock: { type: Boolean, default: false },
  addedAt: { type: Date, default: Date.now }
});

const wishlistSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'EmailUser',
      required: true,
      unique: true
    },
    items: { type: [wishlistItemSchema], default: [] }
  },
  { timestamps: true }
);

module.exports = mongoose.models.Wishlist || mongoose.model('Wishlist', wishlistSchema);
