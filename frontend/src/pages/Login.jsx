import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Mail, Lock, CheckCircle, AlertCircle } from 'lucide-react';
import axios from 'axios';

export default function Login({ setAuth }) {
  const [isForgot, setIsForgot] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [status, setStatus] = useState({ type: '', msg: '' });

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      // Mocked axios endpoint
      const res = await axios.post('http://localhost:5000/api/auth/login', { email, password });
      localStorage.setItem('token', res.data.token);
      setAuth(true);
    } catch (err) {
      setStatus({ type: 'error', msg: err.response?.data?.error || 'Login failed' });
    }
  };

  const handleForgot = async (e) => {
    e.preventDefault();
    setStatus({ type: '', msg: '' });
    try {
      const res = await axios.post('http://localhost:5000/api/auth/forgot-password', { email });
      setStatus({ type: 'success', msg: `Link sent to ${email} (Check server console for demo Ethereal link)` });
    } catch (err) {
      setStatus({ type: 'error', msg: err.response?.data?.error || 'Failed to send' });
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-primary-50 to-primary-100 relative overflow-hidden">
      {/* Background Orbs */}
      <div className="absolute top-[-10%] left-[-10%] w-96 h-96 bg-primary-200 rounded-full mix-blend-multiply filter blur-3xl opacity-70 animate-blob"></div>
      <div className="absolute top-[20%] right-[-10%] w-96 h-96 bg-purple-200 rounded-full mix-blend-multiply filter blur-3xl opacity-70 animate-blob animation-delay-2000"></div>
      
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="card-glass w-full max-w-md p-8 relative z-10 bg-white/90"
      >
        <div className="text-center mb-8">
          <h1 className="text-3xl font-black text-primary-600 tracking-tight">TextileHisab</h1>
          <p className="text-gray-500 mt-2 font-medium">
            {isForgot ? 'Reset your password' : 'Login to your ERP system'}
          </p>
        </div>

        {status.msg && (
          <div className={`p-4 rounded-xl mb-6 flex items-center gap-3 ${status.type === 'error' ? 'bg-red-50 text-red-700' : 'bg-green-50 text-green-700'}`}>
            {status.type === 'error' ? <AlertCircle className="w-5 h-5"/> : <CheckCircle className="w-5 h-5"/>}
            <span className="text-sm font-semibold">{status.msg}</span>
          </div>
        )}

        <AnimatePresence mode="wait">
          {!isForgot ? (
             <motion.form 
               key="login"
               initial={{ opacity: 0, x: -20 }}
               animate={{ opacity: 1, x: 0 }}
               exit={{ opacity: 0, x: 20 }}
               onSubmit={handleLogin} 
               className="space-y-6"
             >
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">Email Address</label>
                  <div className="relative">
                    <Mail className="w-5 h-5 text-gray-400 absolute left-4 top-1/2 -translate-y-1/2" />
                    <input 
                      type="email" 
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="input-field pl-12 bg-gray-50/50" 
                      placeholder="boss@textile.com"
                    />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between items-center mb-2">
                    <label className="block text-sm font-bold text-gray-700">Password</label>
                    <button type="button" onClick={() => { setIsForgot(true); setStatus({type:'',msg:''}); }} className="text-sm font-bold text-primary-600 hover:text-primary-700">Forgot Password?</button>
                  </div>
                  <div className="relative">
                    <Lock className="w-5 h-5 text-gray-400 absolute left-4 top-1/2 -translate-y-1/2" />
                    <input 
                      type="password" 
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="input-field pl-12 bg-gray-50/50" 
                      placeholder="••••••••"
                    />
                  </div>
                </div>

                <div className="flex items-center gap-2">
                   <input type="checkbox" id="remember" className="w-4 h-4 text-primary-600 rounded" />
                   <label htmlFor="remember" className="text-sm font-medium text-gray-600">Remember Me</label>
                </div>

                <button type="submit" className="w-full btn-primary text-xl shadow-primary-500/30">
                   Secure Login
                </button>
             </motion.form>
          ) : (
             <motion.form 
               key="forgot"
               initial={{ opacity: 0, x: 20 }}
               animate={{ opacity: 1, x: 0 }}
               exit={{ opacity: 0, x: -20 }}
               onSubmit={handleForgot} 
               className="space-y-6"
             >
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">Email Address</label>
                  <div className="relative">
                    <Mail className="w-5 h-5 text-gray-400 absolute left-4 top-1/2 -translate-y-1/2" />
                    <input 
                      type="email" 
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="input-field pl-12 bg-gray-50/50" 
                      placeholder="Enter registered email"
                    />
                  </div>
                </div>

                <button type="submit" className="w-full btn-primary bg-gray-800 hover:bg-gray-900 text-xl shadow-gray-500/30">
                   Send Reset Link
                </button>

                <div className="text-center">
                  <button type="button" onClick={() => { setIsForgot(false); setStatus({type:'',msg:''}); }} className="text-sm font-bold text-gray-500 hover:text-gray-800 transition">
                     &larr; Back to Login
                  </button>
                </div>
             </motion.form>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}
