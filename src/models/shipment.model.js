const mongoose = require('mongoose');
const createGeoPointSchema = require('./geo-point.schema');

const statusHistorySchema = new mongoose.Schema(
  {
    status: {
      type: String,
      enum: [
        'CREATED',
        'PICKED_UP',
        'IN_TRANSIT',
        'OUT_FOR_DELIVERY',
        'DELIVERED',
        'DELIVERY_FAILED',
        'RETURN_IN_TRANSIT',
        'RETURNED',
        'CANCELLED'
      ],
      required: true
    },
    note: { type: String, trim: true, maxlength: 500, default: '' },
    timestamp: { type: Date, default: Date.now },
    location: { type: createGeoPointSchema(), default: undefined }
  },
  { _id: false }
);

const shipmentSchema = new mongoose.Schema(
  {
    orderId: { type: mongoose.Schema.Types.ObjectId, ref: 'Order', required: true, index: true },
    trackingNumber: { type: String, required: true, unique: true, uppercase: true, trim: true },
    courierName: { type: String, trim: true, default: '' },
    riderName: { type: String, trim: true, default: '' },
    riderPhone: { type: String, trim: true, default: '' },
    currentLocation: { type: createGeoPointSchema(), default: undefined },
    estimatedDeliveryTime: { type: Date, default: null },
    statusHistory: { type: [statusHistorySchema], default: [] },
    proofOfDeliveryUrl: { type: String, trim: true, default: '' },
    returnPickupWindow: { type: String, trim: true, default: '' }
  },
  { timestamps: true }
);

shipmentSchema.index({ currentLocation: '2dsphere' });

module.exports = mongoose.models.Shipment || mongoose.model('Shipment', shipmentSchema);
