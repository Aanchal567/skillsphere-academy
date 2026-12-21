const Razorpay = require('razorpay');

let instance = null;

// Keys are read from environment variables only. They are never sent to the browser
// (only the public key id is exposed, which Razorpay Checkout needs).
const isPlaceholder = (v) => !v || /^(your_|replace|changeme|xxx)/i.test(v);

const isRazorpayConfigured = () =>
  !isPlaceholder(process.env.RAZORPAY_KEY_ID) && !isPlaceholder(process.env.RAZORPAY_KEY_SECRET);

const getRazorpay = () => {
  if (!isRazorpayConfigured()) return null;
  if (!instance) {
    instance = new Razorpay({
      key_id: process.env.RAZORPAY_KEY_ID,
      key_secret: process.env.RAZORPAY_KEY_SECRET,
    });
  }
  return instance;
};

module.exports = { getRazorpay, isRazorpayConfigured };
