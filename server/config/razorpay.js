const Razorpay = require('razorpay');

let instance = null;

// Keys are read from environment variables only. They are never sent to the browser
// (only the public key id is exposed, which Razorpay Checkout needs).
const isPlaceholder = (v) => !v || /^(your_|replace|changeme|xxx)/i.test(v);

const getKeys = () => ({
  keyId: process.env.RAZORPAY_KEY_ID?.trim(),
  keySecret: process.env.RAZORPAY_KEY_SECRET?.trim(),
});

const isRazorpayConfigured = () => {
  const { keyId, keySecret } = getKeys();
  return !isPlaceholder(keyId) && !isPlaceholder(keySecret);
};

const getRazorpay = () => {
  if (!isRazorpayConfigured()) return null;
  if (!instance) {
    const { keyId, keySecret } = getKeys();
    instance = new Razorpay({
      key_id: keyId,
      key_secret: keySecret,
    });
  }
  return instance;
};

module.exports = { getRazorpay, isRazorpayConfigured };
