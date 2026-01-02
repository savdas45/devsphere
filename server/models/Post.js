const mongoose = require('mongoose');

const PostSchema = new mongoose.Schema({
  author: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  type: { type: String, enum: ['post', 'poll'], default: 'post' },
  
  // Content
  title: String,
  description: String,
  mediaUrl: String, // Can be Image OR Video URL
  mediaType: { type: String, enum: ['image', 'video', 'none'], default: 'none' },
  tags: [String],

  // Poll Specifics
  question: String,
  options: [{ text: String, votes: { type: Number, default: 0 } }],
  votedUsers: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],

  // Interactions
  upvotes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }], // Array of User IDs who liked
  comments: [{
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    text: String,
    createdAt: { type: Date, default: Date.now }
  }]
}, { timestamps: true });

module.exports = mongoose.model('Post', PostSchema);