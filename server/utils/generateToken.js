const jwt = require('jsonwebtoken');

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE || '7d',
  });
};

const generateTempToken = (email) => {
  return jwt.sign({ email, purpose: 'reset-password' }, process.env.JWT_SECRET, {
    expiresIn: '10m', // Valid for 10 minutes only
  });
};

module.exports = {
  generateToken,
  generateTempToken,
};
