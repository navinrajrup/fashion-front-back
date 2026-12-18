const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema(
  {
    productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true, index: true },
    variantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Variant', default: null },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'EmailUser', required: true },
    orderId: { type: mongoose.Schema.Types.ObjectId, ref: 'Order', required: true },
    rating: {
      type: Number,
      min: 1,
      max: 5,
      required: true,
      validate: { validator: Number.isInteger, message: 'Rating must be a whole number from 1 to 5' }
    },
    title: { type: String, trim: true, maxlength: 160, default: '' },
    comment: { type: String, trim: true, maxlength: 5000, default: '' },
    fitFeedback: { type: String, enum: ['RUNS_SMALL', 'TRUE_TO_SIZE', 'RUNS_LARGE'], default: null },
    mediaUrls: { type: [{ type: String, trim: true }], default: [] },
    isVerifiedPurchase: { type: Boolean, default: false },
    helpfulCount: { type: Number, min: 0, validate: Number.isInteger, default: 0 }
  },
  { timestamps: true }
);

reviewSchema.index({ userId: 1, productId: 1, orderId: 1 }, { unique: true });
reviewSchema.index({ productId: 1, createdAt: -1 });

module.exports = mongoose.models.Review || mongoose.model('Review', reviewSchema);
