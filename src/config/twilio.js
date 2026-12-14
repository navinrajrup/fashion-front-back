const twilio = require('twilio');

console.log('SID:', process.env.TWILIO_ACCOUNT_SID);
console.log('Token loaded:', !!process.env.TWILIO_AUTH_TOKEN);
console.log('Verify SID:', process.env.TWILIO_VERIFY_SERVICE_SID);

const client = twilio(
    process.env.TWILIO_ACCOUNT_SID,
    process.env.TWILIO_AUTH_TOKEN
);

module.exports = client;