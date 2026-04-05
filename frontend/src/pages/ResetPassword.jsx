import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Lock, CheckCircle, AlertCircle } from 'lucide-react';

export default function ResetPassword() {
  const { token } = useParams();
  const navigate = useNavigate();
  const [password, setPassword] = useState('');
  const [status, setStatus] = useState({ type: '', msg: '' });

  const handleReset = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post(`http://localhost:5000/api/auth/reset-password/${token}`, { password });
      setStatus({ type: 'success', msg: 'Password reset successfully! Redirecting...' });
      setTimeout(() => {
        window.location.href = '/';
      }, 2000);
    } catch (err) {
      setStatus({ type: 'error', msg: err.response?.data?.error || 'Invalid or expired token' });
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-primary-50 to-primary-100 relative overflow-hidden">
      <div className="card-glass w-full max-w-md p-8 relative z-10 bg-white/90">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-black text-primary-600 tracking-tight">TextileHisab</h1>
          <p className="text-gray-500 mt-2 font-medium">Create new password</p>
        </div>

        {status.msg && (
          <div className={`p-4 rounded-xl mb-6 flex items-center gap-3 ${status.type === 'error' ? 'bg-red-50 text-red-700' : 'bg-green-50 text-green-700'}`}>
            {status.type === 'error' ? <AlertCircle className="w-5 h-5"/> : <CheckCircle className="w-5 h-5"/>}
            <span className="text-sm font-semibold">{status.msg}</span>
          </div>
        )}

        <form onSubmit={handleReset} className="space-y-6">
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">New Password</label>
            <div className="relative">
              <Lock className="w-5 h-5 text-gray-400 absolute left-4 top-1/2 -translate-y-1/2" />
              <input 
                type="password" 
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="input-field pl-12 bg-gray-50/50" 
                placeholder="Enter strong password"
              />
            </div>
          </div>

          <button type="submit" className="w-full btn-primary text-xl shadow-primary-500/30">
            Confirm Reset
          </button>
        </form>
      </div>
    </div>
  );
}
