import React, { useEffect, useState } from 'react';
import axios from 'axios';
import PostCard from '../components/PostCard';
import SkeletonPost from '../components/SkeletonPost'; // Import the Pro Skeleton

const Home = () => {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { fetchPosts(); }, []);

  const fetchPosts = async () => {
    try {
      // Optional: Simulate a small delay to see the beautiful skeleton animation
       await new Promise(resolve => setTimeout(resolve, 1000)); 
      
      const res = await axios.get(`${import.meta.env.VITE_API_URL}/api/posts`);
      setPosts(res.data);
    } catch (err) { 
      console.error(err); 
    } finally { 
      setLoading(false); 
    }
  };

  return (
    <div className="min-h-screen text-slate-100">
      <div className="max-w-2xl mx-auto">
        
        {/* Futuristic Gradient Header */}
        <h1 className="text-3xl font-black mb-8 text-transparent bg-clip-text bg-gradient-to-r from-white via-cyan-400 to-purple-500 hidden md:block animate-pulse">
            Your Feed
        </h1>
        
        {loading ? (
           // PRO LOADING STATE: Show 3 Skeleton Cards
           <div className="space-y-6">
             <SkeletonPost />
             <SkeletonPost />
             <SkeletonPost />
           </div>
        ) : (
           // DATA LOADED STATE
           <div className="space-y-6">
             {posts.map(post => <PostCard key={post._id} post={post} />)}
             
             {posts.length === 0 && (
                <div className="text-center py-20 bg-white/5 rounded-3xl border border-white/5 backdrop-blur-sm">
                    <p className="text-gray-400 text-lg">No posts yet.</p>
                    <p className="text-cyan-400 text-sm mt-2">Be the first to create one!</p>
                </div>
             )}
           </div>
        )}
      </div>
    </div>
  );
};

export default Home;