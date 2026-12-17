require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { MongoClient, ObjectId } = require('mongodb');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const app = express();
const PORT = process.env.PORT || 3000;
const client = new MongoClient(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017');
const DB_NAME = process.env.DB_NAME || 'student_management';
const JWT_SECRET = process.env.JWT_SECRET || 'development_only_change_this_secret';

app.use(cors({ origin: 'http://localhost:4200' }));
app.use(express.json());

let users, students, courses;

function createToken(user) {
  return jwt.sign({ id: user._id.toString(), email: user.email }, JWT_SECRET, { expiresIn: '1d' });
}
function auth(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : '';
  if (!token) return res.status(401).json({ message: 'Please sign in first.' });
  try { req.user = jwt.verify(token, JWT_SECRET); next(); }
  catch { return res.status(401).json({ message: 'Session expired. Please sign in again.' }); }
}
function validId(id) { return ObjectId.isValid(id); }

app.get('/', (req, res) => res.json({ message: 'Student Management System API is running.' }));

app.post('/api/auth/register', async (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password || password.length < 6)
      return res.status(400).json({ message: 'Name, email and a password of at least 6 characters are required.' });
    const normalizedEmail = String(email).trim().toLowerCase();
    if (await users.findOne({ email: normalizedEmail }))
      return res.status(409).json({ message: 'An account with this email already exists.' });
    const user = { name: String(name).trim(), email: normalizedEmail, password: await bcrypt.hash(password, 10), createdAt: new Date() };
    const result = await users.insertOne(user);
    user._id = result.insertedId;
    res.status(201).json({ token: createToken(user), user: { name: user.name, email: user.email } });
  } catch (e) { console.error(e); res.status(500).json({ message: 'Registration failed.' }); }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const email = String(req.body.email || '').trim().toLowerCase();
    const user = await users.findOne({ email });
    if (!user || !await bcrypt.compare(req.body.password || '', user.password))
      return res.status(401).json({ message: 'Incorrect email or password.' });
    res.json({ token: createToken(user), user: { name: user.name, email: user.email } });
  } catch (e) { console.error(e); res.status(500).json({ message: 'Login failed.' }); }
});

app.get('/api/students', auth, async (req, res) => {
  const data = await students.find({}).sort({ name: 1 }).toArray();
  res.json(data);
});
app.post('/api/students', auth, async (req, res) => {
  const { name, email, phone = '', course, year = 1, attendance = 0, marks = 0 } = req.body;
  if (!name || !email || !course) return res.status(400).json({ message: 'Name, email and course are required.' });
  const record = { name: String(name).trim(), email: String(email).trim().toLowerCase(), phone: String(phone), course: String(course).trim(), year: Number(year), attendance: Number(attendance), marks: Number(marks), createdAt: new Date() };
  const result = await students.insertOne(record);
  res.status(201).json({ ...record, _id: result.insertedId });
});
app.put('/api/students/:id', auth, async (req, res) => {
  if (!validId(req.params.id)) return res.status(400).json({ message: 'Invalid student ID.' });
  const { name, email, phone = '', course, year = 1, attendance = 0, marks = 0 } = req.body;
  if (!name || !email || !course) return res.status(400).json({ message: 'Name, email and course are required.' });
  const update = { name: String(name).trim(), email: String(email).trim().toLowerCase(), phone: String(phone), course: String(course).trim(), year: Number(year), attendance: Number(attendance), marks: Number(marks), updatedAt: new Date() };
  const result = await students.updateOne({ _id: new ObjectId(req.params.id) }, { $set: update });
  if (!result.matchedCount) return res.status(404).json({ message: 'Student not found.' });
  res.json({ message: 'Student updated successfully.' });
});
app.delete('/api/students/:id', auth, async (req, res) => {
  if (!validId(req.params.id)) return res.status(400).json({ message: 'Invalid student ID.' });
  const result = await students.deleteOne({ _id: new ObjectId(req.params.id) });
  if (!result.deletedCount) return res.status(404).json({ message: 'Student not found.' });
  res.json({ message: 'Student deleted successfully.' });
});

app.get('/api/courses', auth, async (req, res) => res.json(await courses.find({}).sort({ name: 1 }).toArray()));
app.post('/api/courses', auth, async (req, res) => {
  const { name, description = '' } = req.body;
  if (!name) return res.status(400).json({ message: 'Course name is required.' });
  const course = { name: String(name).trim(), description: String(description), createdAt: new Date() };
  const result = await courses.insertOne(course);
  res.status(201).json({ ...course, _id: result.insertedId });
});

async function start() {
  try {
    await client.connect();
    const db = client.db(DB_NAME);
    users = db.collection('users');
    students = db.collection('students');
    courses = db.collection('courses');
    await users.createIndex({ email: 1 }, { unique: true });
    app.listen(PORT, () => console.log(`API running at http://localhost:${PORT}`));
    console.log(`Connected to MongoDB database: ${DB_NAME}`);
  } catch (error) {
    console.error('Could not connect to MongoDB:', error.message);
    process.exit(1);
  }
}
start();