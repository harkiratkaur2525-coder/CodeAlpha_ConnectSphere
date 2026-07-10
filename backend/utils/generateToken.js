import jwt from 'jsonwebtoken';

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET || 'supersecretjwtkeyforconnectsphereplatform2026', {
    expiresIn: process.env.JWT_EXPIRE || '7d',
  });
};

export default generateToken;
