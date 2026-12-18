const mongoose = require('mongoose');
const createGeoPointSchema = require('./geo-point.schema');

const addressSchema = new mongoose.Schema(
  {
    line1: { type: String, required: true, trim: true },
    line2: { type: String, trim: true, default: '' },
    city: { type: String, required: true, trim: true },
    state: { type: String, required: true, trim: true },
    pincode: { type: String, required: true, trim: true, match: /^[1-9]\d{5}$/ },
    country: { type: String, trim: true, default: 'India' }
  },
  { _id: false }
);

const openingHoursDaySchema = new mongoose.Schema(
  {
    opensAt: { type: String, match: /^(?:[01]\d|2[0-3]):[0-5]\d$/ },
    closesAt: { type: String, match: /^(?:[01]\d|2[0-3]):[0-5]\d$/ },
    isClosed: { type: Boolean, default: false }
  },
  { _id: false }
);

const storeSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 160 },
    code: { type: String, required: true, unique: true, uppercase: true, trim: true, maxlength: 40 },
    address: { type: addressSchema, required: true },
    location: { type: createGeoPointSchema(), required: true },
    phone: { type: String, required: true, trim: true, maxlength: 30 },
    openingHours: { type: Map, of: openingHoursDaySchema, default: undefined },
    serviceablePincodes: {
      type: [{ type: String, trim: true, match: /^[1-9]\d{5}$/ }],
      default: [],
      index: true
    },
    supportsStorePickup: { type: Boolean, default: false },
    supportsTryAtHomeDispatch: { type: Boolean, default: false },
    isActive: { type: Boolean, default: true }
  },
  { timestamps: true }
);

storeSchema.index({ location: '2dsphere' });

module.exports = mongoose.models.Store || mongoose.model('Store', storeSchema);
