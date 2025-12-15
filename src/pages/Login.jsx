import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useSupabase } from '../context/SupabaseContext.jsx';
import { supabase } from '../lib/supabase.js';
import { Button } from "@/components/ui/button.jsx";
import { Card } from "@/components/ui/card.jsx";
import { Input } from "@/components/ui/input.jsx";
import { Label } from "@/components/ui/label.jsx";
import { MapPin, Loader2, AlertCircle } from "lucide-react";

// Password validation constants
const MIN_PASSWORD_LENGTH = 8;

export default function Login() {
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { login, isAuthenticated, user } = useSupabase();
  
  // Redirect when authenticated
  useEffect(() => {
    if (isAuthenticated && user) {
      const redirectPath = user.role === 'admin' ? '/admin-home' : '/employee-dashboard';
      navigate(redirectPath, { replace: true });
    }
  }, [isAuthenticated, user, navigate]);
  
  // Don't render login form if already authenticated
  if (isAuthenticated && user) {
    return null;
  }
  
  // Check for success message and clear errors when component mounts
  useEffect(() => {
    const message = searchParams.get('message');
    const verified = searchParams.get('verified');
    
    if (message) {
      setSuccessMessage(message);
    } else if (verified === 'true') {
      setSuccessMessage('Email verified successfully! You can now sign in.');
    }
    setError('');
  }, [searchParams]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    if (isSignUp) {
      if (password !== confirmPassword) {
        setError('Passwords do not match');
        setLoading(false);
        return;
      }
      if (password.length < MIN_PASSWORD_LENGTH) {
        setError(`Password must be at least ${MIN_PASSWORD_LENGTH} characters long`);
        setLoading(false);
        return;
      }
      try {
        // Check if employee exists and is pending
        const { data: existingEmployee, error: checkError } = await supabase
          .from('users')
          .select('*')
          .eq('email', email)
          .single();

        if (checkError && checkError.code !== 'PGRST116') {
          throw new Error('Error checking employee status');
        }

        if (!existingEmployee) {
          throw new Error('You must be added as an employee by an administrator before signing up');
        }

        if (existingEmployee.status === 'active') {
          // Check if Supabase auth user actually exists
          const { data: authUsers } = await supabase.auth.admin.listUsers();
          const authUserExists = authUsers.users.some(u => u.email === email);
          
          if (authUserExists) {
            throw new Error('Account already exists and is active. Please sign in instead.');
          }
          // If no auth user exists, allow signup to create it
        }

        // Create Supabase auth user with email verification
        const { data, error } = await supabase.auth.signUp({
          email: email,
          password: password,
          options: {
            emailRedirectTo: `${window.location.origin}/fieldforcetracker/login?verified=true`,
            data: {
              full_name: name || existingEmployee.name,
              employee_id: existingEmployee.employee_id
            }
          }
        });

        if (error) throw error;

        if (data.user && !data.user.email_confirmed_at) {
          setSuccessMessage('Verification email sent! Please check your email and click the verification link before signing in.');
        } else {
          setSuccessMessage('Account created successfully! Please sign in.');
        }
        
        setIsSignUp(false);
        setEmail('');
        setPassword('');
        setConfirmPassword('');
        setName('');
      } catch (err) {
        setError(err.message || 'Failed to create account');
      }
      setLoading(false);
    } else {
      try {
        await login(email, password);
      } catch (err) {
        setError(err.message || 'Login failed. Please try again.');
      }
      setLoading(false);
    }
  };
return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <div className="bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-8 pb-16">
          <div className="text-center">
            <div className="w-16 h-16 bg-gradient-to-br from-blue-100 to-indigo-100 rounded-2xl flex items-center justify-center mx-auto mb-6">
              <MapPin className="w-8 h-8 text-blue-600" />
            </div>
            <h1 className="text-3xl font-semibold text-white mb-2">AutoRobotics Field Tracker</h1>
            <p className="text-white/70 text-sm">Secure access to your field operations dashboard</p>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 -mt-12 pb-12">
        <div className="max-w-md mx-auto">
          {/* Login Form */}
          <Card className="bg-white/80 backdrop-blur-sm p-8 shadow-lg border border-slate-200/50 rounded-2xl animate-slide-up">
            <div className="text-center mb-6">
              <h2 className="text-xl font-semibold text-slate-900 mb-2">
                {isSignUp ? 'Create Account' : 'Welcome Back'}
              </h2>
              <p className="text-slate-600 text-sm">
                {isSignUp ? 'Sign up to get started' : 'Sign in to access your dashboard'}
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              
              {successMessage && (
                <div className="bg-gradient-to-r from-green-50 to-emerald-50 border border-green-200 rounded-xl p-4 flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center flex-shrink-0">
                    <AlertCircle className="w-4 h-4 text-green-600" />
                  </div>
                  <p className="text-green-700 text-sm">{successMessage}</p>
                </div>
              )}

              {error && (
                <div className="bg-gradient-to-r from-red-50 to-pink-50 border border-red-200 rounded-xl p-4 flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-red-100 flex items-center justify-center flex-shrink-0">
                    <AlertCircle className="w-4 h-4 text-red-600" />
                  </div>
                  <p className="text-red-700 text-sm">{error}</p>
                </div>
              )}

              {isSignUp && (
                <div className="space-y-2">
                  <Label htmlFor="name" className="text-slate-700 font-medium">Full Name</Label>
                  <Input
                    id="name"
                    type="text"
                    placeholder="Enter your full name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                    className="h-10 rounded-lg border-slate-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
              )}

              <div className="space-y-2">
                <Label htmlFor="email" className="text-slate-700 font-medium">Email Address</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="Enter your email address"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="h-10 rounded-lg border-slate-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="password" className="text-slate-700 font-medium">Password</Label>
                <Input
                  id="password"
                  type="password"
                  placeholder={isSignUp ? "Create a password (min 8 characters)" : "Enter your password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="h-10 rounded-lg border-slate-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>

              {isSignUp && (
                <div className="space-y-2">
                  <Label htmlFor="confirmPassword" className="text-slate-700 font-medium">Confirm Password</Label>
                  <Input
                    id="confirmPassword"
                    type="password"
                    placeholder="Confirm your password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    required
                    className="h-10 rounded-lg border-slate-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
              )}

              <Button
                type="submit"
                disabled={loading}
                className="w-full h-10 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-all duration-200 disabled:opacity-70"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin mr-2" />
                    {isSignUp ? 'Creating Account...' : 'Signing In...'}
                  </>
                ) : (
                  <>
                    {isSignUp ? 'Create Account' : 'Sign In'}
                  </>
                )}
              </Button>

              <div className="text-center pt-4">
                <button
                  type="button"
                  onClick={() => {
                    setIsSignUp(!isSignUp);
                    setError('');
                    setSuccessMessage('');
                  }}
                  className="text-blue-600 hover:text-blue-700 text-sm font-medium"
                >
                  {isSignUp ? 'Already have an account? Sign in' : "Don't have an account? Sign up"}
                </button>
              </div>





            </form>
          </Card>

          {/* Footer */}
          <div className="text-center mt-8">
            <p className="text-slate-500 text-sm">
              Secure field team tracking for automotive industry
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}