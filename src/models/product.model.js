const mongoose = require('mongoose');

const mediaSchema = new mongoose.Schema(
  {
    url: { type: String, required: true, trim: true },
    type: { type: String, enum: ['IMAGE', 'VIDEO'], required: true }
  },
  { _id: false }
);

const ratingSummarySchema = new mongoose.Schema(
  {
    avgRating: { type: Number, min: 0, max: 5, default: 0 },
    totalReviews: { type: Number, min: 0, validate: Number.isInteger, default: 0 }
  },
  { _id: false }
);

const productSchema = new mongoose.Schema(
  {
    brandId: { type: mongoose.Schema.Types.ObjectId, ref: 'Brand', required: true, index: true },
    categoryIds: {
      type: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Category' }],
      default: [],
      index: true
    },
    title: { type: String, required: true, trim: true, maxlength: 240 },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true, maxlength: 260 },
    description: { type: String, trim: true, default: '' },
    fabric: { type: String, trim: true, default: '' },
    careInstructions: { type: String, trim: true, default: '' },
    gender: { type: String, enum: ['MEN', 'WOMEN', 'KIDS', 'UNISEX'], required: true },
    basePrice: { type: Number, required: true, min: 0 },
    mrp: { type: Number, required: true, min: 0 },
    discountPercent: { type: Number, min: 0, max: 100, default: 0 },
    media: { type: [mediaSchema], default: [] },
    tags: { type: [String], trim: true, default: [] },
    ratingSummary: { type: ratingSummarySchema, default: () => ({}) },
    isOnlineDeliveryAvailable: { type: Boolean, default: true },
    isTryAtHomeEligible: { type: Boolean, default: false },
    isStorePickupAvailable: { type: Boolean, default: false }
  },
  { timestamps: true }
);

productSchema.index({ title: 'text', tags: 'text' });

module.exports = mongoose.models.Product || mongoose.model('Product', productSchema);
