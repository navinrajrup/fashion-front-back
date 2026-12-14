const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
    {
        mobileNumber: {
            type: String,
            required: true,
            unique: true
        },

        isVerified: {
            type: Boolean,
            default: true
        },

        role: {
            type: String,
            default: 'customer'
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model('User', userSchema);