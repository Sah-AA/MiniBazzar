const rateLimit = require('express-rate-limit');
const crypto = require('crypto');

const generateKey = (req, res) => {
  if (req.cookies && req.cookies.guestId) {
    return req.cookies.guestId;
  }

  const guestId = crypto.randomUUID();
  res.cookie('guestId', guestId, {
    maxAge: 365 * 24 * 60 * 60 * 1000,
    httpOnly: true,
    sameSite: 'lax'
  });

  return guestId;
};

const globalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  keyGenerator: generateKey,
  message: {
    status: 429,
    error: 'Too many requests, please try again after 15 minutes.'
    
  },
  standardHeaders: true,
  legacyHeaders: false,
}
);

const orderLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 10,
  keyGenerator: generateKey,
  message: {
    status: 429,
    error: 'Too many orders placed, please wait a minute.'
  },
  standardHeaders: true,
  legacyHeaders: false,
});

const productListLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 10,
  keyGenerator: generateKey,
  message: {
    status: 429,
    error: 'Too many requests to product list, slow down!'
  },
  standardHeaders: true,
  legacyHeaders: false,
});

module.exports = { globalLimiter, orderLimiter, productListLimiter };