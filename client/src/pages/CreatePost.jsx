import React, { useState, useContext, useRef } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import { Image, BarChart2, Send, X, ArrowLeft } from 'lucide-react';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';

const CreatePost = () => {
  const [activeTab, setActiveTab] = useState('post');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  
  // Post States
  const [title, setTitle] = useState('');
  const [desc, setDesc] = useState('');
  const [tags, setTags] = useState('');
  const [mediaFile, setMediaFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  
  // Poll States
  const [question, setQuestion] = useState('');
  const [options, setOptions] = useState(['', '', '', '']);

  const { token, user } = useContext(AuthContext);
  const fileInputRef = useRef(null);

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setMediaFile(file);
    setPreviewUrl(URL.createObjectURL(file)); 
  };

  const removeMedia = () => {
    setMediaFile(null);
    setPreviewUrl('');
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handlePostSubmit = async () => {
    if (!desc.trim() && !mediaFile) return toast.error("Write something!");
    setLoading(true);
    let finalMediaUrl = "";
    let mediaType = "none";

    try {
      if (mediaFile) {
        const formData = new FormData();
        formData.append('file', mediaFile);
        const uploadRes = await axios.post(`${import.meta.env.VITE_API_URL}/api/upload`, formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
        finalMediaUrl = uploadRes.data.url;
        mediaType = uploadRes.data.type;
      }

      const payload = {
        type: 'post',
        title: title,
        description: desc,
        tags: tags.split(',').map(t => t.trim()).filter(t => t),
        mediaUrl: finalMediaUrl,
        mediaType: mediaType
      };

      await axios.post(`${import.meta.env.VITE_API_URL}/api/posts`, payload, {
        headers: { 'x-auth-token': token }
      });

      toast.success("Posted!");
      navigate('/'); // Go back home after posting
    } catch (err) {
      toast.error("Failed to post");
    } finally {
      setLoading(false);
    }
  };

  const handlePollSubmit = async () => {
    if (!question.trim()) return toast.error("Ask a question!");
    const validOptions = options.filter(o => o.trim() !== "");
    if (validOptions.length < 2) return toast.error("Fill at least 2 options!");

    setLoading(true);
    try {
      const payload = {
        type: 'poll',
        question,
        options: validOptions.map(opt => ({ text: opt, votes: 0 }))
      };
      await axios.post(`${import.meta.env.VITE_API_URL}/api/posts`, payload, {
        headers: { 'x-auth-token': token }
      });
      toast.success("Poll Created!");
      navigate('/');
    } catch (err) {
      toast.error("Failed to create poll");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-black text-slate-100 p-4 pb-24 md:p-8">
      <div className="max-w-xl mx-auto">
        <button onClick={() => navigate(-1)} className="mb-6 flex items-center gap-2 text-slate-400 hover:text-white transition">
            <ArrowLeft size={20} /> Back
        </button>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-xl">
            <h2 className="text-2xl font-bold mb-6 text-white">Create New</h2>
            
            {/* TABS */}
            <div className="flex gap-6 border-b border-slate-800 pb-3 mb-6">
                <button onClick={() => setActiveTab('post')} className={`flex items-center gap-2 text-sm font-bold pb-2 transition ${activeTab === 'post' ? 'text-blue-500 border-b-2 border-blue-500' : 'text-slate-400'}`}>
                <Image size={18} /> Regular Post
                </button>
                <button onClick={() => setActiveTab('poll')} className={`flex items-center gap-2 text-sm font-bold pb-2 transition ${activeTab === 'poll' ? 'text-blue-500 border-b-2 border-blue-500' : 'text-slate-400'}`}>
                <BarChart2 size={18} /> Create Poll
                </button>
            </div>

            {/* FORM AREA */}
            <div className="space-y-4">
                {activeTab === 'post' ? (
                    <>
                        <input className="w-full bg-transparent text-xl font-bold placeholder-slate-500 focus:outline-none" placeholder="Title (Optional)" value={title} onChange={(e) => setTitle(e.target.value)} />
                        <textarea className="w-full bg-transparent text-lg placeholder-slate-500 focus:outline-none resize-none min-h-[120px]" placeholder="What's on your mind?" value={desc} onChange={(e) => setDesc(e.target.value)} />
                        <input className="w-full bg-slate-800/50 text-sm p-3 rounded-lg border border-slate-700 focus:border-blue-500 outline-none text-blue-400" placeholder="Tags (e.g. react, javascript)" value={tags} onChange={(e) => setTags(e.target.value)} />
                        
                        {previewUrl && (
                            <div className="relative rounded-xl overflow-hidden bg-black border border-slate-800">
                                {mediaFile?.type.startsWith('video') ? (
                                    <video src={previewUrl} className="w-full max-h-60 object-contain" controls />
                                ) : (
                                    <img src={previewUrl} className="w-full max-h-60 object-cover" alt="Preview" />
                                )}
                                <button onClick={removeMedia} className="absolute top-2 right-2 bg-black/70 p-1.5 rounded-full text-white hover:bg-red-500 transition"><X size={16} /></button>
                            </div>
                        )}
                    </>
                ) : (
                    <>
                        <input className="w-full bg-transparent text-xl font-bold placeholder-slate-500 focus:outline-none border-b border-slate-800 pb-2" placeholder="Ask a question..." value={question} onChange={(e) => setQuestion(e.target.value)} />
                        <div className="space-y-3 pt-2">
                            {options.map((opt, i) => (
                                <div key={i} className="flex items-center gap-3">
                                    <span className="text-slate-500 text-sm font-bold w-6">0{i+1}</span>
                                    <input className="flex-1 bg-slate-800 text-sm p-3 rounded-lg border border-slate-700 focus:border-blue-500 outline-none" placeholder={`Option ${i+1}`} value={opt} onChange={(e) => { const newOpts = [...options]; newOpts[i] = e.target.value; setOptions(newOpts); }} />
                                </div>
                            ))}
                        </div>
                    </>
                )}
            </div>

            {/* FOOTER ACTIONS */}
            <div className="flex justify-between items-center mt-6 pt-4 border-t border-slate-800">
                <div>
                    {activeTab === 'post' && (
                        <>
                            <input type="file" ref={fileInputRef} onChange={handleFileChange} className="hidden" accept="image/*,video/*" />
                            <button onClick={() => fileInputRef.current.click()} className="p-2 bg-slate-800 rounded-full text-blue-400 hover:bg-slate-700 transition"><Image size={24} /></button>
                        </>
                    )}
                </div>
                <button onClick={activeTab === 'post' ? handlePostSubmit : handlePollSubmit} disabled={loading} className="bg-blue-600 hover:bg-blue-500 text-white px-8 py-2 rounded-full font-bold transition flex items-center gap-2 disabled:opacity-50">
                    {loading ? "Posting..." : <>Post <Send size={18}/></>}
                </button>
            </div>
        </div>
      </div>
    </div>
  );
};
export default CreatePost;