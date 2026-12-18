const mongoose = require('mongoose');

const couponSchema = new mongoose.Schema(
  {
    code: { type: String, required: true, unique: true, uppercase: true, trim: true, maxlength: 40 },
    title: { type: String, required: true, trim: true, maxlength: 160 },
    discountType: { type: String, enum: ['PERCENTAGE', 'FLAT', 'FREE_CONVENIENCE_FEE'], required: true },
    value: { type: Number, min: 0, required: true },
    maxDiscount: { type: Number, min: 0, default: null },
    minOrderAmount: { type: Number, min: 0, default: 0 },
    applicableCategoryIds: {
      type: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Category' }],
      default: []
    },
    applicableBrandIds: {
      type: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Brand' }],
      default: []
    },
    applicableFulfillmentTypes: {
      type: [{ type: String, enum: ['ONLINE_DELIVERY', 'TRY_AT_HOME', 'STORE_PICKUP'] }],
      default: []
    },
    startDate: { type: Date, required: true },
    endDate: {
      type: Date,
      required: true,
      validate: {
        validator(endDate) {
          return !this.startDate || endDate >= this.startDate;
        },
        message: 'Coupon endDate must be on or after startDate'
      }
    },
    usageLimit: { type: Number, min: 0, validate: Number.isInteger, default: null },
    usedCount: { type: Number, min: 0, validate: Number.isInteger, default: 0 },
    isActive: { type: Boolean, default: true }
  },
  { timestamps: true }
);

couponSchema.index({ isActive: 1, startDate: 1, endDate: 1 });

module.exports = mongoose.models.Coupon || mongoose.model('Coupon', couponSchema);
