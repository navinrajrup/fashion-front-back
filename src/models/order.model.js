const mongoose = require('mongoose');

const addressSnapshotSchema = new mongoose.Schema(
  {
    fullName: { type: String, required: true, trim: true },
    mobileNumber: { type: String, required: true, trim: true },
    pincode: { type: String, required: true, trim: true },
    houseNumber: { type: String, trim: true, default: '' },
    street: { type: String, required: true, trim: true },
    landmark: { type: String, trim: true, default: '' },
    city: { type: String, required: true, trim: true },
    state: { type: String, required: true, trim: true },
    type: { type: String, enum: ['Home', 'Work', 'Other'], default: 'Home' }
  },
  { _id: false }
);

const storeSnapshotSchema = new mongoose.Schema(
  {
    storeId: { type: mongoose.Schema.Types.ObjectId, ref: 'Store' },
    name: { type: String, required: true, trim: true },
    code: { type: String, required: true, trim: true },
    phone: { type: String, trim: true, default: '' },
    address: {
      line1: { type: String, required: true, trim: true },
      line2: { type: String, trim: true, default: '' },
      city: { type: String, required: true, trim: true },
      state: { type: String, required: true, trim: true },
      pincode: { type: String, required: true, trim: true },
      country: { type: String, trim: true, default: 'India' }
    }
  },
  { _id: false }
);

const orderItemSchema = new mongoose.Schema(
  {
    productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
    variantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Variant', required: true },
    title: { type: String, required: true, trim: true },
    size: { type: String, trim: true, default: '' },
    color: { type: String, trim: true, default: '' },
    qty: { type: Number, min: 1, validate: Number.isInteger, required: true },
    unitPrice: { type: Number, min: 0, required: true }
  },
  { _id: false }
);

const pricingSchema = new mongoose.Schema(
  {
    mrpTotal: { type: Number, min: 0, required: true },
    discount: { type: Number, min: 0, required: true, default: 0 },
    tryAtHomeConvenienceFee: { type: Number, min: 0, required: true, default: 0 },
    deliveryFee: { type: Number, min: 0, required: true, default: 0 },
    tax: { type: Number, min: 0, required: true, default: 0 },
    totalPayable: { type: Number, min: 0, required: true }
  },
  { _id: false }
);

const orderSchema = new mongoose.Schema(
  {
    orderNumber: { type: String, required: true, unique: true, trim: true, uppercase: true },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'EmailUser', required: true, index: true },
    fulfillmentType: {
      type: String,
      enum: ['ONLINE_DELIVERY', 'TRY_AT_HOME', 'STORE_PICKUP'],
      required: true
    },
    items: { type: [orderItemSchema], required: true, validate: items => items.length > 0 },
    shippingAddress: {
      type: addressSnapshotSchema,
      required() {
        return ['ONLINE_DELIVERY', 'TRY_AT_HOME'].includes(this.fulfillmentType);
      }
    },
    storeSnapshot: {
      type: storeSnapshotSchema,
      required() {
        return this.fulfillmentType === 'STORE_PICKUP';
      }
    },
    pricing: { type: pricingSchema, required: true },
    paymentStatus: {
      type: String,
      enum: ['PENDING', 'PAID', 'FAILED', 'REFUNDED', 'PARTIALLY_REFUNDED'],
      default: 'PENDING',
      required: true
    },
    orderStatus: {
      type: String,
      enum: [
        'PLACED',
        'CONFIRMED',
        'PACKED',
        'OUT_FOR_DELIVERY',
        'TRY_AT_HOME_IN_PROGRESS',
        'READY_FOR_PICKUP',
        'DELIVERED',
        'COMPLETED',
        'CANCELLED',
        'RETURNED'
      ],
      default: 'PLACED',
      required: true
    }
  },
  { timestamps: true }
);

orderSchema.index({ userId: 1, createdAt: -1 });

module.exports = mongoose.models.Order || mongoose.model('Order', orderSchema);
