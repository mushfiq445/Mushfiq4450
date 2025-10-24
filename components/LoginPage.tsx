import React, { useState } from 'react';
import { Icons } from './Icons';

interface LoginPageProps {
  onLoginSuccess: (email: string) => void;
}

const SocialLogins: React.FC = () => (
    <>
        <div className="my-6">
            <div className="divider-or">OR</div>
        </div>
        <div className="flex justify-center space-x-4">
            <button className="social-login-btn" aria-label="Sign in with Google">
                <Icons.Google className="w-6 h-6" />
            </button>
            <button className="social-login-btn" aria-label="Sign in with Apple">
                <Icons.Apple className="w-6 h-6 text-white" />
            </button>
            <button className="social-login-btn" aria-label="Sign in with Github">
                <Icons.Github className="w-6 h-6 text-white" />
            </button>
            <button className="social-login-btn" aria-label="Sign in with Facebook">
                <Icons.Facebook className="w-6 h-6" />
            </button>
        </div>
    </>
);


const SignUpSlider: React.FC<{ isOpen: boolean; onClose: () => void; onSignUp: (email: string) => void }> = ({ isOpen, onClose, onSignUp }) => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const handleSignUp = (e: React.FormEvent) => {
        e.preventDefault();
        if (!email.trim()) return;
        setIsLoading(true);
        // Simulate API call for sign up
        setTimeout(() => {
            setIsLoading(false);
            onSignUp(email);
        }, 1500);
    };
    
    return (
        <div className={`signup-slider login-card ${isOpen ? 'is-open' : ''}`}>
            <div className="flex-1 flex flex-col justify-center space-y-8">
                 <div className="text-center">
                    <div className="inline-block">
                        <Icons.ScholarS className="h-12 w-12" />
                    </div>
                    <h1 className="mt-4 text-3xl font-bold text-white">
                        Create Your Account
                    </h1>
                    <p className="mt-2 text-gray-300">Start your learning journey</p>
                </div>
                <form className="space-y-6" onSubmit={handleSignUp}>
                    <div className="input-glow-wrapper">
                        <div className="relative">
                            <span className="absolute inset-y-0 left-0 flex items-center pl-3">
                                <Icons.Envelope className="w-5 h-5 text-gray-400" />
                            </span>
                            <input
                                id="signup-email"
                                type="email"
                                required
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                className="w-full pl-10 pr-3 py-3 bg-transparent border-none rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-0"
                                placeholder="Email address"
                            />
                        </div>
                    </div>
                    <div className="input-glow-wrapper">
                        <div className="relative">
                            <span className="absolute inset-y-0 left-0 flex items-center pl-3">
                                <Icons.Lock className="w-5 h-5 text-gray-400" />
                            </span>
                            <input
                                id="signup-password"
                                type="password"
                                required
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                className="w-full pl-10 pr-3 py-3 bg-transparent border-none rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-0"
                                placeholder="Password"
                            />
                        </div>
                    </div>
                    <div>
                        <button
                        type="submit"
                        disabled={isLoading}
                        className="w-full flex justify-center py-3 px-4 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-accent hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-accent disabled:opacity-50 btn-glow"
                        >
                        {isLoading ? <Icons.Loader className="w-5 h-5 animate-spin" /> : 'Create Account'}
                        </button>
                    </div>
                </form>
                <SocialLogins />
                <p className="text-center text-sm text-gray-400">
                    Already have an account?{' '}
                    <button onClick={onClose} className="font-medium text-accent hover:underline">
                        Sign In
                    </button>
                </p>
            </div>
        </div>
    );
};


export const LoginPage: React.FC<LoginPageProps> = ({ onLoginSuccess }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSignUpVisible, setSignUpVisible] = useState(false);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setIsLoading(true);
    // Simulate API call
    setTimeout(() => {
      setIsLoading(false);
      onLoginSuccess(email);
    }, 1500);
  };

  return (
    <div className="futuristic-bg w-screen h-screen flex items-center justify-center p-4 overflow-hidden">
      <div className="w-full max-w-md p-8 space-y-6 rounded-2xl login-card">
        <div className="text-center">
            <div className="inline-block">
                <Icons.ScholarS className="h-16 w-16" />
            </div>
          <h1 className="mt-4 text-3xl font-bold text-white">
            Welcome to ScholarAI
          </h1>
          <p className="mt-2 text-gray-300">Sign in to your account</p>
        </div>
        <form className="space-y-6" onSubmit={handleLogin}>
          <div className="input-glow-wrapper">
            <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3">
                    <Icons.Envelope className="w-5 h-5 text-gray-400" />
                </span>
                <input
                    id="email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full pl-10 pr-3 py-3 bg-transparent border-none rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-0"
                    placeholder="Email address"
                />
            </div>
          </div>
          <div className="input-glow-wrapper">
            <div className="relative">
                 <span className="absolute inset-y-0 left-0 flex items-center pl-3">
                    <Icons.Lock className="w-5 h-5 text-gray-400" />
                </span>
                <input
                    id="password"
                    name="password"
                    type="password"
                    autoComplete="current-password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full pl-10 pr-3 py-3 bg-transparent border-none rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-0"
                    placeholder="Password"
                />
            </div>
          </div>
          <div>
            <button
              type="submit"
              disabled={isLoading}
              className="w-full flex justify-center py-3 px-4 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-accent hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-accent disabled:opacity-50 btn-glow"
            >
              {isLoading ? (
                <Icons.Loader className="w-5 h-5 animate-spin" />
              ) : (
                'Sign In'
              )}
            </button>
          </div>
        </form>
        <SocialLogins />
        <p className="text-center text-sm text-gray-400">
            Don't have an account?{' '}
            <button onClick={() => setSignUpVisible(true)} className="font-medium text-accent hover:underline">
                Sign Up
            </button>
        </p>
      </div>
       <SignUpSlider isOpen={isSignUpVisible} onClose={() => setSignUpVisible(false)} onSignUp={onLoginSuccess} />
    </div>
  );
};