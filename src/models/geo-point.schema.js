const mongoose = require('mongoose');

const createGeoPointSchema = () => new mongoose.Schema(
  {
    type: {
      type: String,
      enum: ['Point'],
      default: 'Point',
      required: true
    },
    coordinates: {
      type: [Number],
      required: true,
      validate: {
        validator(coordinates) {
          return Array.isArray(coordinates)
            && coordinates.length === 2
            && Number.isFinite(coordinates[0])
            && Number.isFinite(coordinates[1])
            && coordinates[0] >= -180
            && coordinates[0] <= 180
            && coordinates[1] >= -90
            && coordinates[1] <= 90;
        },
        message: 'Coordinates must be [longitude, latitude] within valid ranges'
      }
    }
  },
  { _id: false, id: false }
);

module.exports = createGeoPointSchema;
