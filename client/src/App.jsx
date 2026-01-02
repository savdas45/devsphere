import React, { useContext } from 'react';
import { BrowserRouter, Routes, Route, useLocation, Navigate } from 'react-router-dom';
import { AuthProvider, AuthContext } from './context/AuthContext';
import { Toaster } from 'react-hot-toast';
import { Loader2 } from 'lucide-react';

// Pages & Components
import Home from './pages/Home';
import Login from './pages/Login';
import Profile from './pages/Profile';
import CreatePost from './pages/CreatePost';
import Sidebar from './components/Sidebar';
import MobileNav from './components/MobileNav';
import MobileHeader from './components/MobileHeader';

// Layout handles responsive navigation & Background Animations
const Layout = ({ children }) => {
  const location = useLocation();
  const { user } = useContext(AuthContext);
  
  // Show navs only if logged in and not on login page
  const showNav = location.pathname !== '/login' && user;

  return (
    <div className="relative min-h-screen bg-[#030014] text-slate-100 overflow-hidden font-sans">
      
      {/* 🟢 1. BACKGROUND AMBIENT GLOWS (The Magic Layer) */}
      <div className="fixed top-0 left-0 w-full h-full overflow-hidden pointer-events-none z-0">
         <div className="absolute top-[-10%] left-[-10%] w-[500px] h-[500px] bg-purple-600/20 rounded-full blur-[120px] animate-pulse"></div>
         <div className="absolute bottom-[-10%] right-[-10%] w-[600px] h-[600px] bg-blue-600/20 rounded-full blur-[120px] animate-pulse delay-1000"></div>
         <div className="absolute top-[40%] left-[40%] w-[300px] h-[300px] bg-cyan-500/10 rounded-full blur-[100px] animate-float"></div>
      </div>

      {/* 🟢 2. NAVIGATION LAYER (High Z-Index to sit above background) */}
      <div className="relative z-50">
        {/* Sidebar: Floating Pill on Desktop */}
        {showNav && <Sidebar />}
        
        {/* Header: Glass strip on Mobile */}
        {showNav && <MobileHeader />}
        
        {/* Mobile Nav: Floating Island on Mobile Bottom */}
        {showNav && <MobileNav />}
      </div>

      {/* 🟢 3. MAIN CONTENT LAYER */}
      {/* md:ml-24 -> Pushes content right to account for the floating sidebar 
          pt-20 -> Pushes content down on mobile to account for MobileHeader 
      */}
      <div className={`relative z-10 flex-1 transition-all duration-300 ${showNav ? 'md:ml-24 pt-20 md:pt-8 px-4' : ''}`}>
        <div className="max-w-3xl mx-auto pb-24 md:pb-0">
           {children}
        </div>
      </div>

    </div>
  );
};

const ProtectedRoute = ({ children }) => {
  const { user, token, loading } = useContext(AuthContext);
  // Show a clean spinner while checking auth
  if (loading) {
    return (
      <div className="min-h-screen bg-[#030014] flex items-center justify-center text-white">
        <Loader2 className="animate-spin text-cyan-400" size={40} />
      </div>
    );
  }
  if (!user && !token) return <Navigate to="/login" replace />;
  return children;
};

const PublicRoute = ({ children }) => {
  const { token } = useContext(AuthContext);
  if (token) return <Navigate to="/" replace />;
  return children;
};

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <Toaster 
            position="top-center" 
            toastOptions={{ 
                style: { 
                    background: 'rgba(30, 41, 59, 0.8)', 
                    color: '#fff', 
                    backdropFilter: 'blur(10px)',
                    border: '1px solid rgba(255,255,255,0.1)'
                } 
            }}
        />

        <Layout>
          <Routes>
            <Route path="/login" element={<PublicRoute><Login /></PublicRoute>} />
            
            <Route path="/" element={<ProtectedRoute><Home /></ProtectedRoute>} />
            <Route path="/profile/:id" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
            <Route path="/create" element={<ProtectedRoute><CreatePost /></ProtectedRoute>} />

            <Route path="*" element={<Navigate to="/login" replace />} />
          </Routes>
        </Layout>
      
      </BrowserRouter>
    </AuthProvider>
  );
}