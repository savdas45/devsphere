import React, { useState, useContext } from 'react';
import { Heart, MessageCircle, Share2, Bookmark, Send, Trash2, X } from 'lucide-react';
import { AuthContext } from '../context/AuthContext';
import axios from 'axios';
import moment from 'moment';
import toast from 'react-hot-toast';
import { motion, AnimatePresence } from 'framer-motion';

const PostCard = ({ post }) => {
  const { user, token } = useContext(AuthContext);
  const [localPost, setLocalPost] = useState(post);
  const [showComments, setShowComments] = useState(false);
  const [commentText, setCommentText] = useState("");
  const [isDeleted, setIsDeleted] = useState(false);
  
  // New State for Image Lightbox
  const [isExpanded, setIsExpanded] = useState(false);

  // Safe Bookmark Check
  const [isBookmarked, setIsBookmarked] = useState(
    user?.bookmarks?.includes(post._id) || false
  );

  const currentUpvotes = localPost.upvotes || [];
  const isLiked = user && currentUpvotes.includes(user?._id);
  const totalVotes = localPost.options?.reduce((a, b) => a + b.votes, 0) || 0;

  // CHECK OWNERSHIP
  const currentUserId = user?.id || user?._id;
  const isAuthor = currentUserId === localPost.author?._id;

  // --- DELETE HANDLER ---
  const handleDelete = async () => {
    if (!window.confirm("Are you sure you want to delete this post?")) return;

    try {
      await axios.delete(`${import.meta.env.VITE_API_URL}/api/posts/${localPost._id}`, {
        headers: { 'x-auth-token': token }
      });
      setIsDeleted(true);
      toast.success("Post deleted");
    } catch (err) {
      toast.error("Failed to delete post");
    }
  };

  // --- LIKE HANDLER ---
  const handleLike = async () => {
    if (!token || !user) return toast.error("Please login to like!");
    
    const originalUpvotes = [...currentUpvotes];
    let newUpvotes;
    
    if (isLiked) {
        newUpvotes = originalUpvotes.filter(id => id !== user._id);
    } else {
        newUpvotes = [...originalUpvotes, user._id];
    }
    
    setLocalPost({ ...localPost, upvotes: newUpvotes });

    try {
      await axios.put(`${import.meta.env.VITE_API_URL}/api/posts/like/${localPost._id}`, {}, {
        headers: { 'x-auth-token': token }
      });
    } catch (err) {
      setLocalPost({ ...localPost, upvotes: originalUpvotes });
      toast.error("Like failed");
    }
  };

  // --- VOTE HANDLER ---
  const handleVote = async (index) => {
    if (!token || !user) return toast.error("Login to vote");
    if (localPost.votedUsers?.includes(user._id)) return toast.error("You already voted!");

    try {
      const res = await axios.put(`${import.meta.env.VITE_API_URL}/api/posts/vote/${localPost._id}`, 
        { optionIndex: index }, 
        { headers: { 'x-auth-token': token } }
      );
      setLocalPost(res.data);
      toast.success("Voted!");
    } catch (err) { 
      toast.error(err.response?.data?.msg || "Error voting"); 
    }
  };

  // --- COMMENT HANDLER ---
  const handleComment = async (e) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    if (!token || !user) return toast.error("Login to comment");

    try {
      const res = await axios.post(`${import.meta.env.VITE_API_URL}/api/posts/comment/${localPost._id}`, 
        { text: commentText }, 
        { headers: { 'x-auth-token': token } }
      );
      setLocalPost({ ...localPost, comments: res.data });
      setCommentText("");
      toast.success("Comment added!");
    } catch (err) { toast.error("Failed to comment"); }
  };

  // --- SHARE & BOOKMARK ---
  const handleShare = () => {
    const link = `${window.location.origin}/post/${post._id}`; 
    navigator.clipboard.writeText(link);
    toast.success("Link copied! 🔗");
  };

  const handleBookmark = async () => {
    if (!token) return toast.error("Login to bookmark");
    setIsBookmarked(!isBookmarked); 
    try {
      await axios.put(`${import.meta.env.VITE_API_URL}/api/users/bookmark/${post._id}`, {}, {
        headers: { 'x-auth-token': token }
      });
      toast.success(isBookmarked ? "Removed bookmark" : "Saved bookmark");
    } catch (err) {
      setIsBookmarked(!isBookmarked); 
      toast.error("Failed to bookmark");
    }
  };

  // If deleted, don't render anything
  if (isDeleted) return null;

  return (
    <>
      {/* 1. ANIMATED ENTRANCE WRAPPER */}
      <motion.div 
        initial={{ opacity: 0, y: 50 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="glass-panel rounded-3xl p-5 mb-8 transition-all duration-500 hover:-translate-y-2 relative overflow-hidden group"
      >
        
        {/* Glow Background Blob */}
        <div className="absolute top-[-50%] left-[-50%] w-full h-full bg-blue-500/10 blur-[100px] rounded-full pointer-events-none group-hover:bg-purple-500/20 transition-colors duration-700"></div>

        {/* --- HEADER --- */}
        <div className="flex justify-between items-start relative z-10 mb-4">
          <div className="flex items-center gap-3">
            <div className="relative">
              {/* Neon Avatar Ring */}
              <div className="absolute inset-0 bg-gradient-to-tr from-cyan-400 to-purple-600 rounded-full blur-[2px]"></div>
              <div className="relative w-12 h-12 rounded-full p-[2px] bg-black">
                  <div className="w-full h-full rounded-full bg-gray-900 flex items-center justify-center overflow-hidden">
                    <span className="text-white font-bold text-lg">
                      {localPost.author?.name ? localPost.author.name[0] : "?"}
                    </span>
                  </div>
              </div>
            </div>
            <div>
              <p className="font-bold text-white tracking-wide hover:text-cyan-400 transition cursor-pointer">
                {localPost.author?.name || "Unknown User"}
              </p>
              <p className="text-gray-400 text-xs tracking-wide">{moment(localPost.createdAt).fromNow()}</p>
            </div>
          </div>

          {/* DELETE BUTTON */}
          {isAuthor && (
            <button 
              onClick={handleDelete}
              className="p-2 text-gray-500 hover:text-red-500 hover:bg-red-500/10 rounded-full transition"
              title="Delete Post"
            >
              <Trash2 size={18} />
            </button>
          )}
        </div>

        {/* --- CONTENT --- */}
        <div className="relative z-10 pl-2">
          {localPost.title && <h2 className="text-xl font-bold text-white mb-2 leading-tight">{localPost.title}</h2>}
          {localPost.description && <p className="text-gray-300 leading-relaxed mb-4 text-sm md:text-base">{localPost.description}</p>}
          
          {/* NEON TAGS */}
          {localPost.tags && localPost.tags.length > 0 && (
            <div className="flex flex-wrap gap-2 mb-4">
              {localPost.tags.map((tag, i) => (
                <span key={i} className="text-[10px] uppercase font-bold tracking-wider text-cyan-400 bg-cyan-900/20 px-2 py-1 rounded border border-cyan-500/30">
                  #{tag}
                </span>
              ))}
            </div>
          )}

          {/* MEDIA (Click to Expand) */}
          {localPost.mediaUrl && (
            <div 
                className="rounded-2xl overflow-hidden border border-white/10 shadow-2xl mb-5 cursor-pointer group/media"
                onClick={() => setIsExpanded(true)}
            >
              {localPost.mediaType === 'video' ? (
                  <video src={localPost.mediaUrl} controls className="w-full max-h-[500px] object-cover" />
              ) : (
                  <img 
                    src={localPost.mediaUrl} 
                    alt="Post content" 
                    className="w-full max-h-[500px] object-cover transform transition duration-700 group-hover/media:scale-105" 
                  />
              )}
            </div>
          )}

          {/* POLLS (Gradient Bars) */}
          {localPost.type === 'poll' && (
            <div className="space-y-3 mb-4">
              <h3 className="text-white font-bold text-lg mb-2">{localPost.question}</h3>
              {localPost.options.map((opt, i) => {
                const percent = totalVotes === 0 ? 0 : Math.round((opt.votes / totalVotes) * 100);
                const isVoted = localPost.votedUsers?.includes(user?._id); 
                return (
                  <div key={i} onClick={() => handleVote(i)} className="relative h-12 rounded-xl bg-white/5 border border-white/5 cursor-pointer overflow-hidden group/poll">
                    <div 
                      className={`absolute left-0 top-0 h-full transition-all duration-700 ease-out 
                        ${isVoted ? 'bg-gradient-to-r from-green-500/40 to-emerald-500/40' : 'bg-gradient-to-r from-blue-600/30 to-purple-600/30 group-hover/poll:w-full'}`} 
                      style={{ width: isVoted ? `${percent}%` : `${percent}%` }}
                    ></div>
                    <div className="absolute inset-0 flex items-center justify-between px-4">
                      <span className="font-medium text-sm text-white/90 z-10">{opt.text} {isVoted && "✓"}</span>
                      <span className="font-bold text-sm text-white z-10">{percent}%</span>
                    </div>
                  </div>
                )
              })}
              <p className="text-gray-500 text-xs mt-1 pl-1">{totalVotes} votes</p>
            </div>
          )}
        </div>

        {/* --- FOOTER ACTIONS --- */}
        <div className="flex items-center justify-between border-t border-white/10 pt-4 mt-2 relative z-10">
          <div className="flex gap-6">
              <button onClick={handleLike} className={`flex items-center gap-2 group transition ${isLiked ? 'text-purple-400' : 'text-gray-400 hover:text-white'}`}>
                  <div className={`p-2 rounded-full group-hover:bg-purple-500/20 transition ${isLiked ? 'bg-purple-500/20' : ''}`}>
                      <Heart size={20} className={isLiked ? "fill-purple-400" : ""} />
                  </div>
                  <span className="text-sm font-bold">{localPost.upvotes?.length || 0}</span>
              </button>
              
              <button onClick={() => setShowComments(!showComments)} className="flex items-center gap-2 group text-gray-400 hover:text-white transition">
                  <div className="p-2 rounded-full group-hover:bg-blue-500/20 transition">
                      <MessageCircle size={20} />
                  </div>
                  <span className="text-sm font-bold">{localPost.comments?.length || 0}</span>
              </button>
              
              <button onClick={handleShare} className="text-gray-400 hover:text-cyan-400 transition p-2 hover:bg-cyan-500/10 rounded-full">
                  <Share2 size={20} />
              </button>
          </div>
          
          <button onClick={handleBookmark} className="transition p-2 rounded-full hover:bg-yellow-500/10">
              <Bookmark size={20} className={isBookmarked ? "fill-yellow-400 text-yellow-400" : "text-gray-400 hover:text-yellow-400"} />
          </button>
        </div>

        {/* --- COMMENTS DRAWER --- */}
        {showComments && (
          <div className="mt-4 pt-4 border-t border-white/10 animate-slide-up-fade">
              <div className="max-h-48 overflow-y-auto space-y-3 mb-3 pr-1 custom-scrollbar">
                  {localPost.comments?.length === 0 && <p className="text-xs text-gray-500 text-center py-2">No comments yet. Be the first!</p>}
                  {localPost.comments?.map((c, idx) => (
                      <div key={idx} className="bg-white/5 p-3 rounded-xl border border-white/5 text-sm flex gap-3">
                          <div className="w-6 h-6 rounded-full bg-gradient-to-tr from-cyan-500 to-blue-500 flex items-center justify-center text-[10px] text-white font-bold shrink-0">
                              {c.user?.name ? c.user.name[0] : "U"}
                          </div>
                          <div>
                              <span className="font-bold text-cyan-400 mr-2 text-xs">{c.user?.name || "User"}</span>
                              <span className="text-gray-300 block">{c.text}</span>
                          </div>
                      </div>
                  ))}
              </div>
              <form onSubmit={handleComment} className="relative">
                  <input 
                      className="w-full bg-black/40 border border-white/10 rounded-full py-3 px-5 text-sm focus:border-cyan-500 focus:shadow-[0_0_10px_rgba(0,243,255,0.3)] transition outline-none text-white placeholder-gray-600" 
                      placeholder="Type a comment..." 
                      value={commentText} 
                      onChange={(e) => setCommentText(e.target.value)} 
                  />
                  <button type="submit" className="absolute right-2 top-2 p-1.5 bg-cyan-500 rounded-full text-black hover:scale-110 transition shadow-[0_0_10px_rgba(0,243,255,0.5)]">
                      <Send size={14}/>
                  </button>
              </form>
          </div>
        )}
      </motion.div>

      {/* 2. FULL SCREEN LIGHTBOX MODAL */}
      <AnimatePresence>
        {isExpanded && localPost.mediaUrl && (
            <motion.div 
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                className="fixed inset-0 z-[100] bg-black/90 backdrop-blur-xl flex items-center justify-center p-4"
                onClick={() => setIsExpanded(false)}
            >
                <button className="absolute top-6 right-6 text-white bg-white/10 p-2 rounded-full hover:bg-red-500 transition shadow-[0_0_15px_rgba(255,0,0,0.4)]">
                    <X size={24}/>
                </button>
                <motion.img 
                    initial={{ scale: 0.8 }} animate={{ scale: 1 }} exit={{ scale: 0.8 }}
                    src={localPost.mediaUrl} 
                    className="max-w-full max-h-[90vh] rounded-xl shadow-[0_0_50px_rgba(0,243,255,0.2)]"
                    onClick={(e) => e.stopPropagation()} // Prevent close on clicking image
                />
            </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default PostCard;