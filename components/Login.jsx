"use client";
import { useState } from 'react';
import { supabase } from '../lib/supabase';

export default function Login({ onLogin }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(false);
  const [icon, setIcon] = useState('fa-user-shield');

  const handleLogin = async (e) => {
    e.preventDefault();
    
    // Autentikasi dengan Supabase Auth
    const { data, error: sbError } = await supabase.auth.signInWithPassword({
      email: username.includes('@') ? username : `${username}@accatk.com`,
      password: password,
    });

    if (sbError) {
      // Fallback lokal & Pembagian Role (Hak Akses)
      if (username === 'kasir1' && password === '123') {
        onLogin({ name: 'Syakira (Kasir 1)', username, role: 'kasir' });
      } else if (username === 'kasir2' && password === '123') {
        onLogin({ name: 'Dini (Kasir 2)', username, role: 'kasir' });
      } else if (username === 'kasir3' && password === '123') {
        onLogin({ name: 'Kasir 3', username, role: 'kasir' });
      } else if (username === 'owner' && password === '123') {
        onLogin({ name: 'Owner (Bos)', username, role: 'owner' });
      } else {
        setError(true);
      }
    } else {
      // Jika pakai Supabase Auth asli, anggap email yang mengandung kata 'owner' punya role owner
      const role = data.user.email.includes('owner') ? 'owner' : 'kasir';
      onLogin({ name: data.user.email.split('@')[0], username: data.user.email, role: role });
    }
  };

  return (
    <div className="fixed inset-0 animated-gradient z-50 flex items-center justify-center p-4">
      <div className="absolute top-1/4 left-1/4 w-72 h-72 bg-blue-500/20 rounded-full filter blur-3xl mix-blend-screen animate-blob"></div>
      <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-purple-500/20 rounded-full filter blur-3xl mix-blend-screen animate-blob animation-delay-2000"></div>
      
      <div className="bg-white/10 backdrop-blur-xl rounded-3xl shadow-2xl max-w-md w-full p-8 border border-white/20 relative overflow-hidden transition-all duration-300 transform hover:scale-[1.01]">
        <div className="text-center mb-6 relative z-10">
          <div className="bg-gradient-to-tr from-blue-600 to-indigo-600 text-white w-16 h-16 rounded-2xl shadow-xl shadow-blue-500/30 flex items-center justify-center mx-auto mb-4 border border-white/20">
            <i className={`fa-solid ${icon} text-2xl transition-all duration-300`}></i>
          </div>
          <h2 className="text-2xl font-extrabold text-white tracking-tight">Sistem Kasir <span className="text-blue-400">ACCatk</span></h2>
          <p className="text-xs text-slate-300 mt-1 font-medium">Autentikasi Aman Next.js (Supabase Ready)</p>
        </div>
        
        {error && (
          <div className="mb-4 p-3 bg-rose-500/20 border border-rose-500/40 text-rose-200 text-xs font-semibold rounded-xl flex items-center gap-2 backdrop-blur-md">
            <i className="fa-solid fa-circle-exclamation text-sm text-rose-400"></i>
            <span>Username atau password salah!</span>
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-4 relative z-10">
          <div>
            <label className="block text-[10px] font-bold text-slate-300 uppercase tracking-wider mb-1.5">ID Username</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400"><i className="fa-solid fa-user text-sm"></i></span>
              <input type="text" value={username} onChange={(e) => setUsername(e.target.value)} onFocus={() => setIcon('fa-user-astronaut')} onBlur={() => setIcon('fa-user-shield')} placeholder="Masukkan username" className="w-full pl-10 pr-4 py-3 bg-white/5 border border-white/10 rounded-xl text-sm text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white/10 focus:border-transparent transition-all font-medium" required />
            </div>
          </div>
          <div>
            <label className="block text-[10px] font-bold text-slate-300 uppercase tracking-wider mb-1.5">Kata Sandi</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400"><i className="fa-solid fa-lock text-sm"></i></span>
              <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} onFocus={() => setIcon('fa-key')} onBlur={() => setIcon('fa-user-shield')} placeholder="••••••••" className="w-full pl-10 pr-4 py-3 bg-white/5 border border-white/10 rounded-xl text-sm text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white/10 focus:border-transparent transition-all font-medium" required />
            </div>
          </div>
          <button type="submit" className="w-full bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 text-white font-bold py-3.5 rounded-xl shadow-lg shadow-blue-500/20 active:scale-[0.98] transition-all text-sm flex items-center justify-center gap-2 border border-white/10 mt-6">
            <i className="fa-solid fa-right-to-bracket"></i> Masuk Ke Aplikasi
          </button>
        </form>
      </div>
    </div>
  );
}