
import React, { useState } from 'react';
import { db } from '../services/mockDb';
import { User } from '../types';
import { Lock, User as UserIcon, LogIn, Hammer } from 'lucide-react';

interface LoginProps {
  onLogin: (user: User) => void;
}

export const Login: React.FC<LoginProps> = ({ onLogin }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    setTimeout(() => {
        const user = db.authenticate(username, password);
        if (user) {
            onLogin(user);
        } else {
            setError('Invalid username or password');
        }
        setLoading(false);
    }, 500); 
  };

  return (
    <div className="min-h-screen bg-slate-900 flex flex-col justify-center items-center p-4 relative overflow-hidden">
       {/* Background Pattern */}
       <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'radial-gradient(#fb923c 1px, transparent 1px)', backgroundSize: '30px 30px' }}></div>

       <div className="w-full max-w-md bg-white rounded-xl shadow-2xl overflow-hidden z-10 border-t-4 border-orange-500">
          <div className="bg-slate-800 p-8 text-center border-b border-slate-700">
             <div className="mx-auto w-16 h-16 bg-orange-500 rounded-lg flex items-center justify-center mb-4 shadow-lg rotate-3 transform hover:rotate-0 transition-all">
                <Hammer className="w-8 h-8 text-white" />
             </div>
             <h1 className="text-3xl font-black text-white tracking-tight uppercase">AP Traders</h1>
             <p className="text-orange-200 mt-1 font-medium tracking-wide text-sm">Building Materials & Hardware</p>
          </div>
          
          <form onSubmit={handleSubmit} className="p-8 space-y-6">
              <div className="text-center mb-6">
                  <h2 className="text-xl font-bold text-slate-800">Staff Login</h2>
                  <p className="text-slate-500 text-xs uppercase tracking-wider font-bold">Secure Access</p>
              </div>

              {error && (
                  <div className="bg-red-50 text-red-600 p-3 rounded border-l-4 border-red-500 text-sm text-center font-bold">
                      {error}
                  </div>
              )}

              <div className="space-y-4">
                  <div className="relative">
                      <UserIcon className="absolute left-3 top-3.5 w-5 h-5 text-slate-400" />
                      <input 
                        type="text" 
                        placeholder="Username" 
                        className="w-full pl-10 pr-4 py-3 border-2 border-slate-200 rounded-lg focus:border-orange-500 focus:ring-0 outline-none transition-all font-medium text-slate-700"
                        value={username}
                        onChange={e => setUsername(e.target.value)}
                        autoFocus
                      />
                  </div>
                  <div className="relative">
                      <Lock className="absolute left-3 top-3.5 w-5 h-5 text-slate-400" />
                      <input 
                        type="password" 
                        placeholder="Password" 
                        className="w-full pl-10 pr-4 py-3 border-2 border-slate-200 rounded-lg focus:border-orange-500 focus:ring-0 outline-none transition-all font-medium text-slate-700"
                        value={password}
                        onChange={e => setPassword(e.target.value)}
                      />
                  </div>
              </div>

              <button 
                type="submit" 
                disabled={loading}
                className="w-full bg-orange-600 hover:bg-orange-700 text-white font-bold py-3.5 rounded-lg transition-all shadow-md flex justify-center items-center uppercase tracking-wide"
              >
                  {loading ? 'Verifying...' : <><LogIn className="w-5 h-5 mr-2" /> Access System</>}
              </button>

              <div className="text-center mt-6 pt-4 border-t border-slate-100">
                  <p className="text-[10px] text-slate-400 uppercase font-bold">
                      System Status: Online
                  </p>
              </div>
          </form>
       </div>
    </div>
  );
};
