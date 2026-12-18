const mongoose = require('mongoose');

const inventorySchema = new mongoose.Schema(
  {
    variantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Variant', required: true },
    storeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Store',
      default: null
    },
    availableQty: { type: Number, min: 0, validate: Number.isInteger, required: true, default: 0 },
    reservedQty: { type: Number, min: 0, validate: Number.isInteger, required: true, default: 0 },
    tryAtHomeBufferQty: { type: Number, min: 0, validate: Number.isInteger, default: 0 },
    lowStockThreshold: { type: Number, min: 0, validate: Number.isInteger, default: 0 }
  },
  { timestamps: true }
);

inventorySchema.index({ variantId: 1, storeId: 1 }, { unique: true });

module.exports = mongoose.models.Inventory || mongoose.model('Inventory', inventorySchema);
