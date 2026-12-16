const router = require('express').Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');

const users = () => mongoose.connection.collection('users');
const FIELDS = ['fullName', 'email', 'college', 'course', 'graduationYear', 'targetRole', 'skills'];
const pick = (body) => Object.fromEntries(FIELDS.filter((k) => body[k] !== undefined).map((k) => [k, body[k]]));
const clean = ({ password, ...user }) => ({ ...user, id: user._id });
const session = (user) => ({ token: jwt.sign({ id: String(user._id) }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }), user: clean(user) });
const run = (fn) => (req, res) => fn(req, res).catch((e) => res.status(e.status || 500).json({ message: e.status ? e.message : 'Server error' }));
const fail = (status, message) => { throw Object.assign(new Error(message), { status }); };

const tries = new Map();
const limit = (req, res, next) => {
  const now = Date.now();
  const list = (tries.get(req.ip) || []).filter((t) => now - t < 15 * 60 * 1000);
  if (list.length >= Number(process.env.AUTH_RATE_LIMIT || 20)) return res.status(429).json({ message: 'Too many attempts, try again later' });
  tries.set(req.ip, [...list, now]);
  next();
};

router.post('/auth/register', limit, run(async (req, res) => {
  const data = pick(req.body);
  data.email = String(data.email || '').trim().toLowerCase();
  const password = String(req.body.password || '');
  if (!data.fullName || !/^\S+@\S+\.\S+$/.test(data.email) || password.length < 8) fail(400, 'Enter a name, a valid email and a password of 8+ characters');
  if (await users().findOne({ email: data.email })) fail(409, 'This email is already registered');
  const user = { ...data, password: await bcrypt.hash(password, 10), role: 'student' };
  user._id = (await users().insertOne(user)).insertedId;
  res.status(201).json(session(user));
}));
router.post('/auth/login', limit, run(async (req, res) => {
  const user = await users().findOne({ email: String(req.body.email || '').trim().toLowerCase() });
  if (!user || !(await bcrypt.compare(String(req.body.password || ''), user.password))) fail(401, 'Wrong email or password');
  res.json(session(user));
}));

const auth = async (req, res, next) => {
  try {
    const { id } = jwt.verify((req.headers.authorization || '').slice(7), process.env.JWT_SECRET);
    req.user = await users().findOne({ _id: new mongoose.Types.ObjectId(id) });
    if (!req.user) throw new Error();
    next();
  } catch { res.status(401).json({ message: 'Please log in again' }); }
};
router.get('/users/profile', auth, (req, res) => res.json({ user: clean(req.user) }));
router.put('/users/profile', auth, run(async (req, res) => {
  const data = pick(req.body);
  if (data.email !== undefined) {
    data.email = String(data.email).trim().toLowerCase();
    if (await users().findOne({ email: data.email, _id: { $ne: req.user._id } })) fail(409, 'This email is already registered');
  }
  await users().updateOne({ _id: req.user._id }, { $set: data });
  res.json({ user: clean({ ...req.user, ...data }) });
}));
module.exports = router;
