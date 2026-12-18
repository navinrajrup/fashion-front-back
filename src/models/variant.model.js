const mongoose = require('mongoose');

const variantSchema = new mongoose.Schema(
  {
    productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true, index: true },
    sku: { type: String, required: true, unique: true, uppercase: true, trim: true, maxlength: 80 },
    size: { type: String, required: true, trim: true, maxlength: 40 },
    colorName: { type: String, required: true, trim: true, maxlength: 80 },
    colorHex: { type: String, trim: true, match: /^#(?:[0-9a-fA-F]{3}){1,2}$/, default: null },
    images: { type: [{ type: String, trim: true }], default: [] },
    mrp: { type: Number, required: true, min: 0 },
    sellingPrice: { type: Number, required: true, min: 0 },
    weightGrams: { type: Number, min: 0, default: 0 },
    barcode: { type: String, trim: true, default: '' },
    isActive: { type: Boolean, default: true }
  },
  { timestamps: true }
);

variantSchema.index({ productId: 1, isActive: 1 });

module.exports = mongoose.models.Variant || mongoose.model('Variant', variantSchema);
