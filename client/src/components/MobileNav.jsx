import { Home, PlusSquare, User, LogOut } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';

const MobileNav = () => {
  const { user, logout } = useContext(AuthContext);
  const location = useLocation();
  const userId = user?.id || user?._id;

  const isActive = (path) => location.pathname === path 
    ? "text-white bg-blue-600/20 shadow-[0_0_15px_rgba(0,243,255,0.3)] scale-110 -translate-y-1" 
    : "text-gray-400 hover:text-white";

  return (
    <div className="md:hidden fixed bottom-6 left-1/2 -translate-x-1/2 w-[90%] max-w-sm z-50">
      <div className="glass-panel rounded-3xl flex justify-between items-center px-6 py-4 shadow-2xl border border-white/10">
        
        <Link to="/" className={`p-2 rounded-xl transition-all duration-300 ${isActive('/')}`}>
          <Home size={24} />
        </Link>

        <Link to="/create" className={`p-2 rounded-xl transition-all duration-300 ${isActive('/create')}`}>
          <PlusSquare size={24} />
        </Link>

        {userId && (
          <Link to={`/profile/${userId}`} className={`p-2 rounded-xl transition-all duration-300 ${isActive(`/profile/${userId}`)}`}>
            <User size={24} />
          </Link>
        )}

        <button onClick={logout} className="text-red-500/80 hover:text-red-400 p-2 transition">
          <LogOut size={22} />
        </button>

      </div>
    </div>
  );
};
export default MobileNav;