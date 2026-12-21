const Subscriber = require('../models/Subscriber');
const Message = require('../models/Message');
const asyncHandler = require('../utils/asyncHandler');

// POST /api/newsletter
exports.subscribe = asyncHandler(async (req, res) => {
  const { email } = req.body;
  const existing = await Subscriber.findOne({ email });
  if (existing) return res.json({ success: true, message: "You're already subscribed. Thank you!" });
  await Subscriber.create({ email });
  res.status(201).json({ success: true, message: 'Subscribed! Watch your inbox for updates.' });
});

// POST /api/contact
exports.sendMessage = asyncHandler(async (req, res) => {
  const { name, email, subject, message } = req.body;
  await Message.create({ name, email, subject, message });
  res.status(201).json({ success: true, message: "Thanks for reaching out! We'll reply soon." });
});
