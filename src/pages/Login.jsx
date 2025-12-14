import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSupabase } from '../context/SupabaseContext.jsx';
import { EnhancedButton } from "@/components/ui/enhanced-button.jsx";
import { GlassCard } from "@/components/ui/glass-card.jsx";
import { Input } from "@/components/ui/input.jsx";
import { Label } from "@/components/ui/label.jsx";
import { MapPin, Loader2, AlertCircle, Building2 } from "lucide-react";

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const { login, loginWithGoogle } = useSupabase();
  
  // Clear errors when component mounts
  useEffect(() => {
    setError('');
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const success = await login(email, password);
      if (success) {
        navigate('/dashboard');
      } else {
        setError('Invalid email or password');
      }
    } catch (err) {
      setError('Login failed. Please try again.');
    }
    
    setLoading(false);
  };

  const handleDemoLogin = (userType) => {
    if (userType === 'employee1') {
      setEmail('rajesh.kumar@autorobotics.com');
      setPassword('demo123');
    } else if (userType === 'employee2') {
      setEmail('priya.sharma@autorobotics.com');
      setPassword('demo123');
    } else if (userType === 'admin') {
      setEmail('admin@autorobotics.com');
      setPassword('admin123');
    }
  };

  const handleGoogleSignIn = async () => {
    try {
      setLoading(true);
      setError(''); // Clear any previous errors
      
      console.log('Attempting Google sign-in...');
      const success = await loginWithGoogle();
      
      if (success) {
        console.log('Google sign-in successful, redirecting...');
        navigate('/dashboard');
      } else {
        console.log('Google sign-in returned false');
        setError('Google sign-in was cancelled or failed');
      }
    } catch (err) {
      console.error('Google sign-in error:', err);
      setError(`Google sign-in failed: ${err.message || 'Unknown error'}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 flex items-center justify-center px-6 relative overflow-hidden">
      {/* Background Elements */}
      <div className="absolute inset-0 bg-gradient-to-br from-blue-600/5 via-indigo-600/10 to-purple-600/5"></div>
      <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-blue-400/10 rounded-full blur-3xl"></div>
      <div className="absolute bottom-1/4 right-1/4 w-64 h-64 bg-indigo-400/10 rounded-full blur-3xl"></div>
      
      <div className="w-full max-w-md relative z-10">
        
        {/* Logo & Title */}
        <div className="text-center mb-8 animate-fade-in">
          <div className="w-20 h-20 bg-gradient-to-br from-blue-600 to-indigo-700 rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-2xl animate-scale-in">
            <MapPin className="w-10 h-10 text-white" />
          </div>
          <h1 className="text-4xl font-bold bg-gradient-to-r from-slate-900 to-blue-800 bg-clip-text text-transparent mb-3">AutoRobotics</h1>
          <p className="text-slate-600 text-lg">Field Force Tracker</p>
        </div>

        {/* Login Form */}
        <GlassCard className="p-8 animate-slide-up" gradient={true}>
          <form onSubmit={handleSubmit} className="space-y-6">
            
            {error && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-center gap-3">
                <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0" />
                <p className="text-red-700 text-sm">{error}</p>
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="email">Email Address</Label>
              <Input
                id="email"
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="h-12"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="h-12"
              />
            </div>

            <EnhancedButton
              type="submit"
              loading={loading}
              disabled={loading}
              variant="primary"
              size="lg"
              icon={Building2}
              className="w-full"
            >
              {loading ? 'Signing In...' : 'Sign In'}
            </EnhancedButton>

            {/* Google Sign In */}
            {true && (
              <>
                <div className="relative">
                  <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-gray-300" />
                  </div>
                  <div className="relative flex justify-center text-sm">
                    <span className="px-2 bg-white text-gray-500">Or continue with</span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleGoogleSignIn}
                  className="w-full flex items-center justify-center px-4 py-3 border border-gray-300 rounded-lg shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 transition-colors"
                >
                  <svg className="w-5 h-5 mr-2" viewBox="0 0 24 24">
                    <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                    <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                    <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                    <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                  </svg>
                  Continue with Google
                </button>
              </>
            )}

            {/* Demo Login */}
            <div className="text-center">
              <p className="text-slate-500 text-sm mb-3">Demo Accounts</p>
              <div className="space-y-2">
                <EnhancedButton
                  type="button"
                  variant="secondary"
                  size="md"
                  onClick={() => handleDemoLogin('employee1')}
                  className="w-full text-sm"
                >
                  Sales Executive - Rajesh (Western)
                </EnhancedButton>
                <EnhancedButton
                  type="button"
                  variant="secondary"
                  size="md"
                  onClick={() => handleDemoLogin('employee2')}
                  className="w-full text-sm"
                >
                  Sales Executive - Priya (Northern)
                </EnhancedButton>
                <EnhancedButton
                  type="button"
                  variant="primary"
                  size="md"
                  onClick={() => handleDemoLogin('admin')}
                  className="w-full text-sm"
                >
                  Admin Dashboard Access
                </EnhancedButton>
              </div>
            </div>

          </form>
        </GlassCard>

        {/* Footer */}
        <div className="text-center mt-8">
          <p className="text-slate-400 text-sm">
            Secure field team tracking for automotive industry
          </p>
        </div>
      </div>
    </div>
  );
}