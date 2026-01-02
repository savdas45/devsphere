const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');
const multer = require('multer');
const path = require('path');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

// --- MODELS ---
const UserSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  avatar: { type: String, default: "" },
  bio: { type: String, default: "" },
  bookmarks: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Post' }]
}, { timestamps: true });

const User = mongoose.model('User', UserSchema);

const PostSchema = new mongoose.Schema({
  author: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  type: { type: String, enum: ['post', 'poll'], default: 'post' },
  title: String,
  description: String,
  mediaUrl: String,
  mediaType: { type: String, default: 'none' },
  tags: [String],
  question: String,
  options: [{ text: String, votes: { type: Number, default: 0 } }],
  votedUsers: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  upvotes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  comments: [{
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    text: String,
    createdAt: { type: Date, default: Date.now }
  }]
}, { timestamps: true });

const Post = mongoose.model('Post', PostSchema);

// --- MIDDLEWARE ---
const authMiddleware = (req, res, next) => {
  const token = req.header('x-auth-token');
  if (!token) return res.status(401).json({ msg: 'No token, authorization denied' });
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded.user;
    next();
  } catch (err) {
    res.status(401).json({ msg: 'Token is not valid' });
  }
};

// --- CONFIG ---
dotenv.config();
const app = express();

app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB Connected"))
  .catch(err => console.log(err));

// --- MULTER STORAGE ---
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, 'uploads/'),
  filename: (req, file, cb) => cb(null, file.fieldname + '-' + Date.now() + path.extname(file.originalname))
});
const upload = multer({ storage: storage });

// ================= ROUTES =================

// 1. UPLOAD
app.post('/api/upload', upload.single('file'), (req, res) => {
  try {
    const fileUrl = `http://localhost:5000/uploads/${req.file.filename}`;
    const type = req.file.mimetype.startsWith('video') ? 'video' : 'image';
    res.json({ url: fileUrl, type: type });
  } catch (err) { res.status(500).json({ error: "Upload failed" }); }
});

// 2. AUTH
app.post('/api/auth/register', async (req, res) => {
  const { name, email, password } = req.body;
  try {
    let user = await User.findOne({ email });
    if (user) return res.status(400).json({ msg: 'User already exists' });
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);
    user = new User({ name, email, password: hashedPassword });
    await user.save();
    const payload = { user: { id: user.id } };
    jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '1d' }, (err, token) => {
      if (err) throw err;
      res.json({ token, user: { id: user.id, name: user.name, email: user.email } });
    });
  } catch (err) { res.status(500).send('Server error'); }
});

app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body;
  try {
    let user = await User.findOne({ email });
    if (!user) return res.status(400).json({ msg: 'Invalid Credentials' });
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ msg: 'Invalid Credentials' });
    const payload = { user: { id: user.id } };
    jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '1d' }, (err, token) => {
      if (err) throw err;
      res.json({ token, user: { id: user.id, name: user.name, email: user.email, bookmarks: user.bookmarks } });
    });
  } catch (err) { res.status(500).send('Server error'); }
});

// 3. POSTS & POLLS
app.get('/api/posts', async (req, res) => {
  try {
    const posts = await Post.find().populate('author', 'name avatar').populate('comments.user', 'name avatar').sort({ createdAt: -1 });
    res.json(posts);
  } catch (err) { res.status(500).send('Server Error'); }
});

app.post('/api/posts', authMiddleware, async (req, res) => {
  try {
    const newPost = new Post({ ...req.body, author: req.user.id });
    const post = await newPost.save();
    res.json(post);
  } catch (err) { res.status(500).send('Server Error'); }
});

app.put('/api/posts/like/:id', authMiddleware, async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (post.upvotes.includes(req.user.id)) {
      post.upvotes = post.upvotes.filter(id => id.toString() !== req.user.id);
    } else {
      post.upvotes.push(req.user.id);
    }
    await post.save();
    res.json(post.upvotes);
  } catch (err) { res.status(500).send('Server Error'); }
});

app.post('/api/posts/comment/:id', authMiddleware, async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    const newComment = { user: req.user.id, text: req.body.text };
    post.comments.unshift(newComment);
    await post.save();
    const updatedPost = await Post.findById(req.params.id).populate('comments.user', 'name avatar');
    res.json(updatedPost.comments);
  } catch (err) { res.status(500).send('Server Error'); }
});

app.put('/api/posts/vote/:id', authMiddleware, async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (post.votedUsers.includes(req.user.id)) return res.status(400).json({ msg: 'Already voted' });
    post.options[req.body.optionIndex].votes += 1;
    post.votedUsers.push(req.user.id);
    await post.save();
    res.json(post);
  } catch (err) { res.status(500).send('Server Error'); }
});

// 4. USERS & BOOKMARKS
app.get('/api/users/:id', async (req, res) => {
  try {
    // 1. Check if the ID is a valid MongoDB ID format
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ msg: 'Invalid User ID format' });
    }

    const user = await User.findById(req.params.id).select('-password');
    
    // 2. Check if user actually exists
    if (!user) {
      return res.status(404).json({ msg: 'User not found' });
    }

    res.json(user);
  } catch (err) { 
    console.error(err.message);
    res.status(500).send('Server Error'); 
  }
});

app.put('/api/users/profile', authMiddleware, async (req, res) => {
  try {
    const { name, bio, avatar } = req.body;
    const user = await User.findById(req.user.id);
    if (name) user.name = name;
    if (bio) user.bio = bio;
    if (avatar) user.avatar = avatar;
    await user.save();
    res.json(user);
  } catch (err) { res.status(500).send('Server Error'); }
});

app.put('/api/users/bookmark/:postId', authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    const postId = req.params.postId;
    if (user.bookmarks.includes(postId)) {
      user.bookmarks = user.bookmarks.filter(id => id.toString() !== postId);
    } else {
      user.bookmarks.push(postId);
    }
    await user.save();
    res.json(user.bookmarks);
  } catch (err) { res.status(500).send('Server Error'); }
});

app.get('/api/users/bookmarks/all', authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    const posts = await Post.find({ _id: { $in: user.bookmarks } }).populate('author', 'name avatar').sort({ createdAt: -1 });
    res.json(posts);
  } catch (err) { res.status(500).send('Server Error'); }
});
// --- TEMPORARY: DELETE ALL DATA ROUTE ---
app.delete('/api/reset', async (req, res) => {
  try {
    await User.deleteMany({}); // Deletes all users
    await Post.deleteMany({}); // Deletes all posts
    res.send("Database Cleared! You can now register a new user.");
  } catch (err) {
    res.status(500).send(err.message);
  }
});

// DELETE POST
app.delete('/api/posts/:id', authMiddleware, async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);

    // 1. Check if post exists
    if (!post) {
      return res.status(404).json({ msg: 'Post not found' });
    }

    // 2. Check if user is the author
    // post.author is an ObjectId, req.user.id is a String. toString() makes them comparable.
    if (post.author.toString() !== req.user.id) {
      return res.status(401).json({ msg: 'User not authorized' });
    }

    // 3. Delete
    await post.deleteOne(); 
    res.json({ msg: 'Post removed' });
    
  } catch (err) {
    console.error(err.message);
    if (err.kind === 'ObjectId') return res.status(404).json({ msg: 'Post not found' });
    res.status(500).send('Server Error');
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server started on port ${PORT}`));