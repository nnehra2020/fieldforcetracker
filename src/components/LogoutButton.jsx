import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button.jsx';
import { LogOut, AlertTriangle } from 'lucide-react';
import { useSupabase } from '../context/SupabaseContext.jsx';
import { useNavigate } from 'react-router-dom';

export default function LogoutButton({ variant = "outline", size = "sm", className = "", showText = true }) {
  const { logout } = useSupabase();
  const navigate = useNavigate();
  const [showConfirm, setShowConfirm] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const handleLogout = async () => {
    setIsLoggingOut(true);
    try {
      logout();
      navigate('/login', { replace: true });
    } catch (error) {
      console.error('Logout failed:', error);
    } finally {
      setIsLoggingOut(false);
      setShowConfirm(false);
    }
  };

  const handleLogoutClick = () => {
    setShowConfirm(true);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Escape') {
      setShowConfirm(false);
    }
  };

  useEffect(() => {
    if (showConfirm) {
      document.addEventListener('keydown', handleKeyDown);
      return () => document.removeEventListener('keydown', handleKeyDown);
    }
  }, [showConfirm]);

  return (
    <>
      <Button
        variant={variant}
        size={size}
        className={className}
        onClick={handleLogoutClick}
        disabled={isLoggingOut}
      >
        <LogOut className="w-4 h-4 mr-1" />
        {showText && (isLoggingOut ? 'Signing out...' : 'Logout')}
      </Button>

      {/* Confirmation Modal */}
      {showConfirm && (
        <div 
          className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="logout-title"
          aria-describedby="logout-description"
        >
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6 transform transition-all">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 rounded-full bg-amber-100 flex items-center justify-center">
                <AlertTriangle className="w-6 h-6 text-amber-600" />
              </div>
              <div>
                <h3 id="logout-title" className="text-lg font-semibold text-slate-900">Sign Out</h3>
                <p className="text-sm text-slate-600">Are you sure you want to sign out?</p>
              </div>
            </div>
            
            <p id="logout-description" className="text-slate-600 mb-6">
              You'll need to sign in again to access your account.
            </p>
            
            <div className="flex gap-3 justify-end">
              <Button
                variant="outline"
                onClick={() => setShowConfirm(false)}
                disabled={isLoggingOut}
                className="border-slate-300 text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </Button>
              <Button
                onClick={handleLogout}
                disabled={isLoggingOut}
                className="bg-red-600 hover:bg-red-700 text-white"
              >
                {isLoggingOut ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                    Signing out...
                  </>
                ) : (
                  <>
                    <LogOut className="w-4 h-4 mr-2" />
                    Sign Out
                  </>
                )}
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}