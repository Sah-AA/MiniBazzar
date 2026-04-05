const jwt = require('jsonwebtoken');
const crypto = require('crypto');

const SECRET = 'minibazzar_secret_key';

const guestToken = (req, res, next) => {
  const token = req.cookies.guestToken;

  if (token) {
    try {
      const decoded = jwt.verify(token, SECRET);
      req.guestId = decoded.guestId;
      return next();
    } catch (err) {}
  }

  const guestId = crypto.randomUUID();

  const newToken = jwt.sign(
    { guestId },
    SECRET,
    { expiresIn: '365d' }
  );

  res.cookie('guestToken', newToken, {
    maxAge: 365 * 24 * 60 * 60 * 1000,
    httpOnly: true,
    sameSite: 'lax'
  });

  req.guestId = guestId;
  next();
};

module.exports = guestToken;