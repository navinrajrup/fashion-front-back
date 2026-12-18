const mongoose = require('mongoose');

const refundDetailsSchema = new mongoose.Schema(
  {
    refundId: { type: String, trim: true, default: '' },
    amount: { type: Number, min: 0 },
    reason: { type: String, trim: true, maxlength: 500, default: '' },
    refundedAt: { type: Date }
  },
  { _id: false }
);

const paymentSchema = new mongoose.Schema(
  {
    orderId: { type: mongoose.Schema.Types.ObjectId, ref: 'Order', required: true, index: true },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'EmailUser', required: true, index: true },
    method: { type: String, enum: ['UPI', 'CARD', 'NET_BANKING', 'WALLET', 'COD'], required: true },
    gatewayName: { type: String, trim: true, default: '' },
    transactionId: { type: String, trim: true, default: undefined, unique: true, sparse: true },
    amount: { type: Number, min: 0, required: true },
    status: { type: String, enum: ['PENDING', 'SUCCESS', 'FAILED', 'REFUNDED'], default: 'PENDING', required: true },
    paidAt: { type: Date, default: null },
    refundDetails: { type: refundDetailsSchema, default: undefined }
  },
  { timestamps: true }
);

paymentSchema.index({ orderId: 1, createdAt: -1 });

module.exports = mongoose.models.Payment || mongoose.model('Payment', paymentSchema);
