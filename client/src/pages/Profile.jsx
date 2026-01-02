import React, { useEffect, useState, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import { useParams } from 'react-router-dom';
import PostCard from '../components/PostCard';
import { MapPin, Calendar, Edit3, X, Save, Loader2 } from 'lucide-react';
import moment from 'moment';
import toast from 'react-hot-toast';

const Profile = () => {
  const { id } = useParams();
  const { user: currentUser, token } = useContext(AuthContext);
  
  const [profileUser, setProfileUser] = useState(null);
  const [posts, setPosts] = useState([]);
  const [activeTab, setActiveTab] = useState('posts'); // 'posts' | 'bookmarks'
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  
  // Form State for Editing
  const [editForm, setEditForm] = useState({ name: '', bio: '', avatar: '' });

  // Get current user ID safely
  const currentUserId = currentUser?.id || currentUser?._id;

  useEffect(() => {
    if (id && id !== 'undefined') {
        fetchProfile();
        fetchPosts();
    }
  }, [id, activeTab]);

  const fetchProfile = async () => {
    try {
      const res = await axios.get(`${import.meta.env.VITE_API_URL}/api/users/${id}`);
      setProfileUser(res.data);
      setEditForm({ 
        name: res.data.name, 
        bio: res.data.bio || '', 
        avatar: res.data.avatar || '' 
      });
    } catch (err) { 
      console.error(err);
      toast.error("Could not load profile");
    } finally {
      setLoading(false);
    }
  };

  const fetchPosts = async () => {
    try {
      // Determine which API endpoint to hit based on the tab
      let endpoint = activeTab === 'posts' 
        ? `${import.meta.env.VITE_API_URL}/api/posts` 
        : `${import.meta.env.VITE_API_URL}/api/users/bookmarks/all`;
      
      const res = await axios.get(endpoint, { headers: { 'x-auth-token': token } });
      
      // If viewing "Posts" tab, filter to show only THIS user's posts
      // If viewing "Bookmarks", the API already returns the correct list
      const data = activeTab === 'posts' 
        ? res.data.filter(p => p.author._id === id || p.author.id === id) 
        : res.data;

      setPosts(data);
    } catch (err) { console.error(err); }
  };

  const handleUpdateProfile = async () => {
    try {
      await axios.put(`${import.meta.env.VITE_API_URL}/api/users/profile`, editForm, {
         headers: { 'x-auth-token': token }
      });
      toast.success("Profile updated!");
      setIsEditing(false);
      fetchProfile(); // Refresh data
    } catch (err) { toast.error("Update failed"); }
  };

  if (loading) return <div className="min-h-screen bg-black flex items-center justify-center text-white"><Loader2 className="animate-spin"/></div>;
  if (!profileUser) return <div className="text-white p-10 text-center">User not found</div>;

  return (
    <div className="min-h-screen bg-black text-slate-100 p-4 md:p-8">
      <div className="max-w-4xl mx-auto">
        
        {/* --- PROFILE HEADER CARD --- */}
        <div className="bg-slate-900 rounded-2xl p-6 md:p-10 mb-8 border border-slate-800 flex flex-col md:flex-row items-center gap-8 relative shadow-xl">
          
          {/* Avatar Section */}
          <div className="w-32 h-32 rounded-full p-1 bg-gradient-to-tr from-blue-500 to-purple-500 shrink-0">
             <img 
               src={profileUser.avatar || "https://cdn.pixabay.com/photo/2015/10/05/22/37/blank-profile-picture-973460_1280.png"} 
               className="w-full h-full rounded-full object-cover bg-black"
               alt="Avatar"
             />
          </div>

          {/* User Info Section */}
          <div className="text-center md:text-left flex-1 w-full">
             {isEditing ? (
                // EDIT MODE
                <div className="space-y-3 animate-fade-in">
                   <div>
                     <label className="text-xs text-slate-500 uppercase font-bold">Display Name</label>
                     <input className="bg-black border border-slate-700 p-2 rounded text-white w-full focus:border-blue-500 outline-none" value={editForm.name} onChange={e=>setEditForm({...editForm, name: e.target.value})} placeholder="Name" />
                   </div>
                   <div>
                     <label className="text-xs text-slate-500 uppercase font-bold">Bio</label>
                     <input className="bg-black border border-slate-700 p-2 rounded text-white w-full focus:border-blue-500 outline-none" value={editForm.bio} onChange={e=>setEditForm({...editForm, bio: e.target.value})} placeholder="Bio (Developer @ ...)" />
                   </div>
                   <div>
                     <label className="text-xs text-slate-500 uppercase font-bold">Avatar URL</label>
                     <input className="bg-black border border-slate-700 p-2 rounded text-white w-full focus:border-blue-500 outline-none" value={editForm.avatar} onChange={e=>setEditForm({...editForm, avatar: e.target.value})} placeholder="https://..." />
                   </div>
                   
                   <div className="flex gap-3 mt-4 justify-center md:justify-start">
                      <button onClick={handleUpdateProfile} className="bg-green-600 hover:bg-green-500 px-4 py-2 rounded-lg flex items-center gap-2 text-sm font-bold transition">
                        <Save size={16}/> Save Changes
                      </button>
                      <button onClick={()=>setIsEditing(false)} className="bg-red-600 hover:bg-red-500 px-4 py-2 rounded-lg flex items-center gap-2 text-sm font-bold transition">
                        <X size={16}/> Cancel
                      </button>
                   </div>
                </div>
             ) : (
               // VIEW MODE
               <>
                 <h1 className="text-3xl font-bold text-white mb-2">{profileUser.name}</h1>
                 <p className="text-slate-400 mb-4 max-w-lg">{profileUser.bio || "No bio yet."}</p>
                 
                 <div className="flex items-center justify-center md:justify-start gap-6 text-sm text-slate-500">
                    <span className="flex items-center gap-1 bg-slate-800/50 px-3 py-1 rounded-full"><MapPin size={14}/> Earth</span>
                    <span className="flex items-center gap-1 bg-slate-800/50 px-3 py-1 rounded-full">
                        <Calendar size={14}/> Joined {moment(profileUser.createdAt).format("MMM YYYY")}
                    </span>
                 </div>
               </>
             )}
          </div>

          {/* Edit Button (Only visible if you are viewing your own profile) */}
          {currentUserId === id && !isEditing && (
             <button onClick={() => setIsEditing(true)} className="absolute top-4 right-4 p-2 bg-slate-800 hover:bg-slate-700 rounded-full transition text-slate-400 hover:text-white" title="Edit Profile">
                <Edit3 size={20} />
             </button>
          )}
        </div>

        {/* --- TABS --- */}
        <div className="flex gap-8 border-b border-slate-800 mb-6">
           <button 
             onClick={() => setActiveTab('posts')} 
             className={`pb-3 text-lg font-bold transition ${activeTab==='posts' ? 'text-blue-500 border-b-2 border-blue-500' : 'text-slate-500 hover:text-slate-300'}`}
           >
              Posts & Polls
           </button>
           
           {/* Only show Bookmarks tab if it's YOUR profile */}
           {currentUserId === id && (
             <button 
               onClick={() => setActiveTab('bookmarks')} 
               className={`pb-3 text-lg font-bold transition ${activeTab==='bookmarks' ? 'text-blue-500 border-b-2 border-blue-500' : 'text-slate-500 hover:text-slate-300'}`}
             >
                Bookmarks
             </button>
           )}
        </div>

        {/* --- POSTS GRID --- */}
        {posts.length === 0 ? (
           <div className="text-center py-20 bg-slate-900/30 rounded-xl border border-dashed border-slate-800">
              <p className="text-slate-500 text-lg">No posts found.</p>
           </div>
        ) : (
           <div className="space-y-6">
              {posts.map(post => <PostCard key={post._id} post={post} />)}
           </div>
        )}

      </div>
    </div>
  );
};

export default Profile;