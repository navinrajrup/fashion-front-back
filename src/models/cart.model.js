const mongoose = require('mongoose');

const priceSnapshotSchema = new mongoose.Schema(
  {
    unitPrice: { type: Number, required: true, min: 0 },
    mrp: { type: Number, min: 0 },
    discountAmount: { type: Number, min: 0, default: 0 }
  },
  { _id: false }
);

const cartItemSchema = new mongoose.Schema({
  productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
  variantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Variant', required: true },
  quantity: { type: Number, min: 1, validate: Number.isInteger, required: true, default: 1 },
  fulfillmentType: {
    type: String,
    enum: ['ONLINE_DELIVERY', 'TRY_AT_HOME', 'STORE_PICKUP'],
    required: true
  },
  priceSnapshot: { type: priceSnapshotSchema, required: true }
});

const cartSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'EmailUser',
      required: true,
      unique: true
    },
    items: { type: [cartItemSchema], default: [] },
    isTryAtHomeSelected: { type: Boolean, default: false },
    tryAtHomeConvenienceFee: { type: Number, min: 0, default: 0 },
    isCodAllowed: { type: Boolean, default: false },
    selectedStoreId: { type: mongoose.Schema.Types.ObjectId, ref: 'Store', default: null },
    appliedCouponCode: { type: String, uppercase: true, trim: true, default: null },
    subtotal: { type: Number, min: 0, default: 0 },
    discountAmount: { type: Number, min: 0, default: 0 },
    deliveryFee: { type: Number, min: 0, default: 0 },
    grandTotal: { type: Number, min: 0, default: 0 }
  },
  { timestamps: true }
);

module.exports = mongoose.models.Cart || mongoose.model('Cart', cartSchema);
