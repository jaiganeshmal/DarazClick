const crypto = require('crypto');

const generateOTP = () => {
  // Generate cryptographically secure random 6 digit numeric code
  const val = crypto.randomInt(100000, 999999);
  return val.toString();
};

module.exports = generateOTP;
