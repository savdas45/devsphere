import { Home, PlusSquare, User, Heart, LogOut, Code2 } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';

const Sidebar = () => {
  const { user, logout } = useContext(AuthContext);
  const location = useLocation();
  const userId = user?.id || user?._id;

  // Active state adds a glowing neon border
  const getLinkClass = (path) => `
    relative group flex items-center justify-center p-3 mb-6 rounded-2xl transition-all duration-300
    ${location.pathname === path 
      ? 'bg-gradient-to-tr from-purple-600 to-blue-600 text-white shadow-[0_0_20px_rgba(188,19,254,0.5)] scale-110' 
      : 'text-gray-400 hover:text-white hover:bg-white/10 hover:scale-105'
    }
  `;

  return (
    <div className="hidden md:flex flex-col items-center fixed left-6 top-1/2 -translate-y-1/2 z-50">
      
      {/* Floating Glass Dock */}
      <div className="glass-panel rounded-full px-3 py-8 flex flex-col items-center border border-white/10">
        
        {/* Logo Icon */}
        <Link to="/" className="mb-8 p-3 bg-white/5 rounded-full border border-white/10 animate-float">
          <Code2 className="text-neon-gradient" size={28} color="#00f3ff" />
        </Link>

        {/* Nav Items */}
        <nav className="flex flex-col gap-2">
          <Link to="/" className={getLinkClass('/')} title="Home">
            <Home size={24} />
          </Link>
          
          <Link to="/create" className={getLinkClass('/create')} title="Create">
            <PlusSquare size={24} />
          </Link>

          <Link to="/notifications" className={getLinkClass('/notifications')} title="Notifications">
            <Heart size={24} />
          </Link>

          {userId && (
            <Link to={`/profile/${userId}`} className={getLinkClass(`/profile/${userId}`)} title="Profile">
              <User size={24} />
            </Link>
          )}
        </nav>

        {/* Logout at bottom */}
        <button onClick={logout} className="mt-8 p-3 text-red-500/70 hover:text-red-400 hover:scale-110 transition rounded-full hover:bg-red-500/10">
          <LogOut size={24} />
        </button>
      </div>
    </div>
  );
};
export default Sidebar;