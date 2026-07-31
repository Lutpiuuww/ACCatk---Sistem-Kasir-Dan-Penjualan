"use client";
import { useState, useEffect } from 'react';

export default function Header({ user, onLogout, activeTab, setActiveTab, search, setSearch }) {
  const [time, setTime] = useState('');

  useEffect(() => {
    const timer = setInterval(() => {
      setTime(new Date().toLocaleDateString('id-ID', { weekday: 'long', year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit', second: '2-digit' }));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <header className="bg-white/60 backdrop-blur-xl border-b border-white/50 sticky top-0 z-40 px-4 py-3 shadow-sm">
      <div className="max-w-7xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-3">
        <div className="flex items-center gap-3">
          <div className="bg-blue-600 text-white p-2.5 rounded-lg shadow-md shadow-blue-200">
            <i className="fa-solid fa-print text-xl animate-pulse"></i>
          </div>
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight text-blue-600">ACCatk <span className="text-xs bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded-full ml-2">Next.js</span></h1>
            <p className="text-xs text-slate-500 font-medium">Kasir Penjualan Alat Tulis Kantor</p>
          </div>
        </div>
        
        <div className="flex bg-slate-100/50 backdrop-blur-md p-1 rounded-xl border border-white/60 text-xs font-bold shadow-sm">
          {user?.role === 'owner' ? (
            <button onClick={() => setActiveTab('owner_dashboard')} className="px-4 py-2 rounded-lg bg-white text-blue-600 shadow-sm transition-all flex items-center gap-1.5">
              <i className="fa-solid fa-chess-king"></i> Dashboard Bos
            </button>
          ) : (
            <>
              <button onClick={() => setActiveTab('pos')} className={`px-4 py-2 rounded-lg transition-all flex items-center gap-1.5 ${activeTab === 'pos' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-600 hover:text-slate-900'}`}>
                <i className="fa-solid fa-cash-register"></i> Utama
              </button>
              <button onClick={() => setActiveTab('report')} className={`px-4 py-2 rounded-lg transition-all flex items-center gap-1.5 ${activeTab === 'report' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-600 hover:text-slate-900'}`}>
                <i className="fa-solid fa-chart-line"></i> Laporan & Stok
              </button>
            </>
          )}
        </div>

        <div className="flex items-center gap-3 w-full sm:w-auto">
          {activeTab === 'pos' && user?.role !== 'owner' && (
            <div className="relative w-full sm:w-56">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400"><i className="fa-solid fa-magnifying-glass text-sm"></i></span>
              <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Cari ATK / Jasa..." className="w-full pl-9 pr-4 py-2 bg-white/50 border border-white/60 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all backdrop-blur-sm" />
            </div>
          )}
          <div className="flex items-center gap-2 bg-blue-50/80 border border-blue-100/50 px-3 py-1.5 rounded-lg text-xs font-semibold text-blue-700 whitespace-nowrap backdrop-blur-sm">
            <i className="fa-solid fa-user-tie"></i> <span>{user?.name}</span>
          </div>
          <button onClick={onLogout} className="bg-rose-50/80 hover:bg-rose-100/80 text-rose-600 border border-rose-200/50 px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1 backdrop-blur-sm">
            <i className="fa-solid fa-right-from-bracket"></i> <span className="hidden sm:inline">Logout</span>
          </button>
          <div className="hidden lg:block text-right text-xs text-slate-500 font-semibold bg-slate-100/50 px-3 py-2 rounded-lg backdrop-blur-sm">{time || 'Loading...'}</div>
        </div>
      </div>
    </header>
  );
}