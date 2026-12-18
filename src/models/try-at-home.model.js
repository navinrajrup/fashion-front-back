const mongoose = require('mongoose');

const itemTrialOutcomeSchema = new mongoose.Schema(
  {
    variantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Variant', required: true },
    outcome: { type: String, enum: ['KEPT', 'RETURNED', 'EXCHANGE_REQUESTED'], required: true },
    notes: { type: String, trim: true, maxlength: 1000, default: '' }
  },
  { _id: false }
);

const tryAtHomeSchema = new mongoose.Schema(
  {
    bookingCode: { type: String, required: true, unique: true, uppercase: true, trim: true },
    orderId: { type: mongoose.Schema.Types.ObjectId, ref: 'Order', required: true, index: true },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'EmailUser', required: true, index: true },
    assignedStoreId: { type: mongoose.Schema.Types.ObjectId, ref: 'Store', required: true },
    stylistOrRiderId: { type: mongoose.Schema.Types.ObjectId, default: null },
    scheduledDate: { type: Date, required: true, index: true },
    timeSlot: { type: String, required: true, trim: true, maxlength: 80 },
    convenienceFee: { type: Number, min: 0, required: true, default: 0 },
    trialDurationMinutes: { type: Number, min: 1, validate: Number.isInteger, required: true },
    itemTrialOutcomes: { type: [itemTrialOutcomeSchema], default: [] },
    sessionStatus: {
      type: String,
      enum: ['SCHEDULED', 'DISPATCHED', 'IN_TRIAL', 'COMPLETED', 'CANCELLED'],
      default: 'SCHEDULED',
      required: true
    }
  },
  { timestamps: true }
);

tryAtHomeSchema.index({ assignedStoreId: 1, scheduledDate: 1 });

module.exports = mongoose.models.TryAtHome || mongoose.model('TryAtHome', tryAtHomeSchema);
