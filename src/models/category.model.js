const mongoose = require('mongoose');

const categorySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 120 },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true, maxlength: 140 },
    parentCategoryId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Category',
      default: null
    },
    imageUrl: { type: String, trim: true, default: '' },
    sortOrder: { type: Number, min: 0, default: 0 },
    isActive: { type: Boolean, default: true },
    tryAtHomeEligible: { type: Boolean, default: false }
  },
  { timestamps: true }
);

categorySchema.index({ parentCategoryId: 1, sortOrder: 1 });

module.exports = mongoose.models.Category || mongoose.model('Category', categorySchema);
