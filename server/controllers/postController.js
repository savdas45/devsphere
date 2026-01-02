const Post = require('../models/Post');
const User = require('../models/User');

// ... (keep createPost and getAllPosts from before)

// TOGGLE LIKE (Upvote/Downvote)
exports.toggleLike = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ msg: 'Post not found' });

    // Check if already liked
    if (post.upvotes.includes(req.user.id)) {
      // Unlike
      post.upvotes = post.upvotes.filter(id => id.toString() !== req.user.id);
    } else {
      // Like
      post.upvotes.push(req.user.id);
    }

    await post.save();
    res.json(post.upvotes); // Return only the new likes array
  } catch (err) {
    res.status(500).send('Server Error');
  }
};

// ADD COMMENT
exports.addComment = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    const newComment = {
      user: req.user.id,
      text: req.body.text
    };

    post.comments.unshift(newComment); // Add to top
    await post.save();

    // Re-fetch to populate user details for the UI
    const updatedPost = await Post.findById(req.params.id)
      .populate('comments.user', 'name avatar');
      
    res.json(updatedPost.comments);
  } catch (err) {
    res.status(500).send('Server Error');
  }
};