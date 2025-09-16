import React, { useState } from 'react';
import { Dialog, DialogContent, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/contexts/AuthContext';
import { Eye, EyeOff, ArrowLeft, X, Mail } from 'lucide-react';
import { FcGoogle } from 'react-icons/fc';
import mountainLogo from '@assets/png5_1757193490912.png';

interface LoginDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function LoginDialog({ open, onOpenChange }: LoginDialogProps) {
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [currentView, setCurrentView] = useState<'initial' | 'email' | 'signup'>('initial');
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    displayName: '',
    confirmPassword: '',
  });
  
  const { login, signup, googleSignIn } = useAuth();
  const { toast } = useToast();

  const handleSubmit = async (type: 'login' | 'signup') => {
    if (!formData.email || !formData.password) {
      toast({
        title: 'Missing Information',
        description: 'Please fill in all required fields.',
        variant: 'destructive',
      });
      return;
    }

    if (type === 'signup' && formData.password !== formData.confirmPassword) {
      toast({
        title: 'Password Mismatch',
        description: 'Passwords do not match.',
        variant: 'destructive',
      });
      return;
    }

    if (formData.password.length < 6) {
      toast({
        title: 'Weak Password',
        description: 'Password must be at least 6 characters long.',
        variant: 'destructive',
      });
      return;
    }

    setLoading(true);
    try {
      if (type === 'login') {
        await login(formData.email, formData.password);
        toast({
          title: 'Welcome back!',
          description: 'You have successfully logged in.',
        });
      } else {
        await signup(formData.email, formData.password, formData.displayName);
        toast({
          title: 'Account Created!',
          description: 'Your account has been created successfully.',
        });
      }
      handleClose();
    } catch (error: any) {
      toast({
        title: 'Authentication Error',
        description: error.message || 'Something went wrong. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setLoading(true);
    try {
      await googleSignIn();
      toast({
        title: 'Welcome!',
        description: 'You have successfully signed in with Google.',
      });
      handleClose();
    } catch (error: any) {
      toast({
        title: 'Google Sign-In Error',
        description: error.message || 'Failed to sign in with Google.',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    onOpenChange(false);
    setCurrentView('initial');
    setFormData({ email: '', password: '', displayName: '', confirmPassword: '' });
    setShowPassword(false);
  };

  const handleBackToInitial = () => {
    setCurrentView('initial');
    setFormData({ email: '', password: '', displayName: '', confirmPassword: '' });
    setShowPassword(false);
  };

  // Initial view - choice between Google and Email
  const renderInitialView = () => (
    <div className="flex flex-col items-center space-y-6 p-8">
      {/* Logo */}
      <div className="w-16 h-16 rounded-full overflow-hidden">
        <img src={mountainLogo} alt="Logo" className="w-full h-full object-cover" />
      </div>
      
      <div className="text-center">
        <h2 className="text-2xl font-semibold text-gray-900 mb-2">
          Sign in to unlock the
        </h2>
        <h2 className="text-2xl font-semibold text-gray-900 mb-8">
          best of our platform.
        </h2>
      </div>

      <div className="w-full space-y-4">
        <Button
          variant="outline"
          onClick={handleGoogleSignIn}
          disabled={loading}
          className="w-full h-12 border-2 border-gray-300 rounded-full text-gray-900 font-medium hover:bg-gray-50 hover:text-gray-900"
        >
          <FcGoogle className="mr-3 h-5 w-5" />
          Continue with Google
        </Button>
        
        <Button
          variant="outline"
          onClick={() => setCurrentView('email')}
          disabled={loading}
          className="w-full h-12 border-2 border-gray-300 rounded-full text-gray-900 font-medium hover:bg-gray-50 hover:text-gray-900"
        >
          <Mail className="mr-3 h-5 w-5" />
          Continue with email
        </Button>
      </div>

      <div className="text-center text-sm text-gray-600 space-y-2">
        <p>
          By proceeding, you agree to our{' '}
          <a href="#" className="text-green-600 hover:underline">Terms of Use</a>{' '}
          and confirm you have read our{' '}
          <a href="#" className="text-green-600 hover:underline">Privacy and Cookie Statement</a>.
        </p>
        <p>
          This site is protected by reCAPTCHA and the Google{' '}
          <a href="#" className="text-green-600 hover:underline">Privacy Policy</a>{' '}
          and <a href="#" className="text-green-600 hover:underline">Terms of Service</a> apply.
        </p>
      </div>
    </div>
  );

  // Email login view
  const renderEmailView = () => (
    <div className="p-8">
      {/* Header with back button */}
      <div className="flex items-center mb-8">
        <Button
          variant="ghost"
          size="sm"
          onClick={handleBackToInitial}
          className="p-2 hover:bg-gray-100 rounded-full"
        >
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div className="flex-1" />
        <div className="w-12 h-12 rounded-full overflow-hidden">
          <img src={mountainLogo} alt="Logo" className="w-full h-full object-cover" />
        </div>
      </div>

      <div className="mb-8">
        <h2 className="text-2xl font-semibold text-gray-900 mb-6">
          Welcome back.
        </h2>
      </div>

      <div className="space-y-6">
        <div className="space-y-2">
          <Label htmlFor="email" className="text-gray-900 font-medium">
            Email address
          </Label>
          <Input
            id="email"
            type="email"
            placeholder="Email"
            value={formData.email}
            onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
            className="h-12 border-gray-300 rounded-lg"
          />
        </div>
        
        <div className="space-y-2">
          <Label htmlFor="password" className="text-gray-900 font-medium">
            Password
          </Label>
          <div className="relative">
            <Input
              id="password"
              type={showPassword ? 'text' : 'password'}
              placeholder="Password"
              value={formData.password}
              onChange={(e) => setFormData(prev => ({ ...prev, password: e.target.value }))}
              className="h-12 border-gray-300 rounded-lg pr-12"
            />
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="absolute right-2 top-1/2 -translate-y-1/2 h-8 w-8 p-0 hover:bg-gray-100"
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </Button>
          </div>
        </div>

        <div className="text-left">
          <a href="#" className="text-green-600 hover:underline text-sm font-medium">
            Forgot password?
          </a>
        </div>

        <Button
          onClick={() => handleSubmit('login')}
          disabled={loading || !formData.email || !formData.password}
          className="w-full h-12 bg-green-700 hover:bg-green-800 text-white font-medium rounded-full"
        >
          {loading ? 'Signing In...' : 'Sign in'}
        </Button>

        <div className="text-center">
          <div className="flex items-center justify-center space-x-4 my-6">
            <div className="flex-1 border-t border-gray-300"></div>
            <span className="text-gray-500 text-sm">Not a member?</span>
            <div className="flex-1 border-t border-gray-300"></div>
          </div>
          
          <button
            onClick={() => setCurrentView('signup')}
            className="text-green-600 hover:underline font-medium"
          >
            Join
          </button>
          <span className="text-gray-600"> to unlock the best of our platform.</span>
        </div>

        <div className="text-center text-xs text-gray-500 space-y-2">
          <p>
            By proceeding, you agree to our{' '}
            <a href="#" className="text-green-600 hover:underline">Terms of Use</a>{' '}
            and confirm you have read our{' '}
            <a href="#" className="text-green-600 hover:underline">Privacy and Cookie Statement</a>.
          </p>
          <p>
            This site is protected by reCAPTCHA and the Google{' '}
            <a href="#" className="text-green-600 hover:underline">Privacy Policy</a>{' '}
            and <a href="#" className="text-green-600 hover:underline">Terms of Service</a> apply.
          </p>
        </div>
      </div>
    </div>
  );

  // Signup view
  const renderSignupView = () => (
    <div className="p-8">
      {/* Header with back button */}
      <div className="flex items-center mb-8">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setCurrentView('email')}
          className="p-2 hover:bg-gray-100 rounded-full"
        >
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div className="flex-1" />
        <div className="w-12 h-12 rounded-full overflow-hidden">
          <img src={mountainLogo} alt="Logo" className="w-full h-full object-cover" />
        </div>
      </div>

      <div className="mb-8">
        <h2 className="text-2xl font-semibold text-gray-900 mb-6">
          Join our community.
        </h2>
      </div>

      <div className="space-y-6">
        <div className="space-y-2">
          <Label htmlFor="signup-name" className="text-gray-900 font-medium">
            Display Name (Optional)
          </Label>
          <Input
            id="signup-name"
            type="text"
            placeholder="Your name"
            value={formData.displayName}
            onChange={(e) => setFormData(prev => ({ ...prev, displayName: e.target.value }))}
            className="h-12 border-gray-300 rounded-lg"
          />
        </div>
        
        <div className="space-y-2">
          <Label htmlFor="signup-email" className="text-gray-900 font-medium">
            Email address
          </Label>
          <Input
            id="signup-email"
            type="email"
            placeholder="Email"
            value={formData.email}
            onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
            className="h-12 border-gray-300 rounded-lg"
          />
        </div>
        
        <div className="space-y-2">
          <Label htmlFor="signup-password" className="text-gray-900 font-medium">
            Password
          </Label>
          <div className="relative">
            <Input
              id="signup-password"
              type={showPassword ? 'text' : 'password'}
              placeholder="Create a password"
              value={formData.password}
              onChange={(e) => setFormData(prev => ({ ...prev, password: e.target.value }))}
              className="h-12 border-gray-300 rounded-lg pr-12"
            />
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="absolute right-2 top-1/2 -translate-y-1/2 h-8 w-8 p-0 hover:bg-gray-100"
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </Button>
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="signup-confirm" className="text-gray-900 font-medium">
            Confirm Password
          </Label>
          <Input
            id="signup-confirm"
            type="password"
            placeholder="Confirm your password"
            value={formData.confirmPassword}
            onChange={(e) => setFormData(prev => ({ ...prev, confirmPassword: e.target.value }))}
            className="h-12 border-gray-300 rounded-lg"
          />
        </div>

        <Button
          onClick={() => handleSubmit('signup')}
          disabled={loading || !formData.email || !formData.password}
          className="w-full h-12 bg-green-700 hover:bg-green-800 text-white font-medium rounded-full"
        >
          {loading ? 'Creating Account...' : 'Create Account'}
        </Button>

        <div className="text-center text-xs text-gray-500 space-y-2">
          <p>
            By proceeding, you agree to our{' '}
            <a href="#" className="text-green-600 hover:underline">Terms of Use</a>{' '}
            and confirm you have read our{' '}
            <a href="#" className="text-green-600 hover:underline">Privacy and Cookie Statement</a>.
          </p>
          <p>
            This site is protected by reCAPTCHA and the Google{' '}
            <a href="#" className="text-green-600 hover:underline">Privacy Policy</a>{' '}
            and <a href="#" className="text-green-600 hover:underline">Terms of Service</a> apply.
          </p>
        </div>
      </div>
    </div>
  );

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-md p-0 gap-0" aria-describedby="login-description">
        <DialogTitle className="sr-only">
          {currentView === 'initial' ? 'Sign in options' : 
           currentView === 'email' ? 'Email sign in' : 
           'Create account'}
        </DialogTitle>
        <DialogDescription id="login-description" className="sr-only">
          {currentView === 'initial' ? 'Choose how you want to sign in to your account' : 
           currentView === 'email' ? 'Sign in with your email and password' : 
           'Create a new account with your email'}
        </DialogDescription>

        {currentView === 'initial' && renderInitialView()}
        {currentView === 'email' && renderEmailView()}
        {currentView === 'signup' && renderSignupView()}
      </DialogContent>
    </Dialog>
  );
}