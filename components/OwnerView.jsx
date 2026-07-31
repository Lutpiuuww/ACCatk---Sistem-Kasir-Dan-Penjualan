"use client";
import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';

export default function OwnerView() {
  const [cashierSales, setCashierSales] = useState({});
  const [liveProducts, setLiveProducts] = useState([]);
  const [recentTransactions, setRecentTransactions] = useState([]);
  const [metrics, setMetrics] = useState({ omset: 0, trx: 0, lowStock: 0, topCashier: '-' });
  const [isLoading, setIsLoading] = useState(true);

  const fetchDashboardData = async () => {
    setIsLoading(true);
    try {
      // 1. Ambil Transaksi (Urutkan dari yang terbaru untuk Live Feed)
      const { data: trxData, error: trxError } = await supabase
        .from('transactions')
        .select('*')
        .order('created_at', { ascending: false });
      
      if (trxError) throw trxError;

      // 2. Ambil Stok Terbaru
      const { data: prodData, error: prodError } = await supabase
        .from('products')
        .select('*')
        .order('stock', { ascending: true });
        
      if (prodError) throw prodError;

      // Kalkulasi Metrik & Penjualan per Kasir
      let totalAll = 0;
      const salesMap = {};
      
      trxData.forEach(trx => {
        const amount = Number(trx.total_amount);
        totalAll += amount;
        salesMap[trx.cashier_name] = (salesMap[trx.cashier_name] || 0) + amount;
      });

      // Cari Kasir Paling Aktif
      let topCashierName = '-';
      let maxSales = 0;
      Object.entries(salesMap).forEach(([name, sales]) => {
        if (sales > maxSales) {
          maxSales = sales;
          topCashierName = name;
        }
      });

      // Hitung Barang Stok Kritis (< 15)
      const lowStockCount = prodData.filter(p => p.stock < 15).length;

      setCashierSales(salesMap);
      setRecentTransactions(trxData.slice(0, 8)); // Ambil 8 transaksi terakhir
      setLiveProducts(prodData);
      setMetrics({ omset: totalAll, trx: trxData.length, lowStock: lowStockCount, topCashier: topCashierName });
      
    } catch (error) {
      console.error("Gagal memuat data Owner:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  return (
    <main className="flex-1 max-w-7xl w-full mx-auto p-4 flex flex-col gap-4">
      
      {/* BARIS 1: TOP KPI CARDS (Glassmorphism) */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Kartu Omset */}
        <div className="bg-white/70 backdrop-blur-xl border border-white/50 rounded-2xl p-4 shadow-sm relative overflow-hidden group">
          <div className="absolute -right-4 -top-4 w-16 h-16 bg-blue-400/20 rounded-full filter blur-2xl group-hover:scale-150 transition-transform"></div>
          <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Total Pendapatan</p>
          <h3 className="text-2xl font-black text-slate-800">Rp {metrics.omset.toLocaleString('id-ID')}</h3>
        </div>

        {/* Kartu Transaksi */}
        <div className="bg-white/70 backdrop-blur-xl border border-white/50 rounded-2xl p-4 shadow-sm relative overflow-hidden group">
          <div className="absolute -right-4 -top-4 w-16 h-16 bg-emerald-400/20 rounded-full filter blur-2xl group-hover:scale-150 transition-transform"></div>
          <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Total Transaksi</p>
          <h3 className="text-2xl font-black text-slate-800">{metrics.trx} <span className="text-sm font-semibold text-slate-500">Nota</span></h3>
        </div>

        {/* Kartu Kasir Terbaik */}
        <div className="bg-white/70 backdrop-blur-xl border border-white/50 rounded-2xl p-4 shadow-sm relative overflow-hidden group">
          <div className="absolute -right-4 -top-4 w-16 h-16 bg-amber-400/20 rounded-full filter blur-2xl group-hover:scale-150 transition-transform"></div>
          <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Kasir Terbaik</p>
          <h3 className="text-lg font-black text-slate-800 truncate">{metrics.topCashier}</h3>
        </div>

        {/* Kartu Stok Kritis */}
        <div className="bg-white/70 backdrop-blur-xl border border-white/50 rounded-2xl p-4 shadow-sm relative overflow-hidden group">
          <div className="absolute -right-4 -top-4 w-16 h-16 bg-rose-400/20 rounded-full filter blur-2xl group-hover:scale-150 transition-transform"></div>
          <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Peringatan Stok</p>
          <h3 className="text-2xl font-black text-rose-600">{metrics.lowStock} <span className="text-sm font-semibold text-slate-500">Barang Menipis</span></h3>
        </div>
      </section>

      {/* BARIS 2: KONTEN UTAMA */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-4 flex-1 overflow-hidden">
        
        {/* KOLOM KIRI (Span 4): Leaderboard & Live Feed Transaksi */}
        <div className="lg:col-span-4 flex flex-col gap-4">
          
          {/* Leaderboard Kasir */}
          <div className="bg-white/70 backdrop-blur-xl border border-white/50 rounded-2xl p-4 shadow-sm">
            <h2 className="text-sm font-bold text-slate-800 border-b border-white/50 pb-2 mb-3"><i className="fa-solid fa-medal text-amber-500 mr-2"></i>Leaderboard Kasir</h2>
            <div className="space-y-2">
              {Object.keys(cashierSales).length === 0 && <p className="text-xs text-slate-400 italic">Belum ada data.</p>}
              {Object.entries(cashierSales).sort((a, b) => b[1] - a[1]).map(([name, total], idx) => (
                <div key={name} className="bg-white/50 border border-white/40 p-2.5 rounded-xl flex justify-between items-center shadow-sm">
                  <div className="flex items-center gap-2">
                    <div className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold ${idx === 0 ? 'bg-amber-100 text-amber-600' : 'bg-slate-200 text-slate-600'}`}>
                      {idx + 1}
                    </div>
                    <span className="text-xs font-bold text-slate-700 truncate max-w-[100px]">{name}</span>
                  </div>
                  <span className="text-xs font-extrabold text-emerald-600">Rp {total.toLocaleString('id-ID')}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Live Feed Transaksi Terakhir */}
          <div className="bg-white/70 backdrop-blur-xl border border-white/50 rounded-2xl p-4 shadow-sm flex-1 flex flex-col overflow-hidden">
            <h2 className="text-sm font-bold text-slate-800 border-b border-white/50 pb-2 mb-3"><i className="fa-solid fa-bolt text-blue-500 mr-2"></i>Transaksi Terakhir</h2>
            <div className="flex-1 overflow-y-auto pr-1 space-y-2">
              {recentTransactions.length === 0 && <p className="text-xs text-slate-400 italic">Belum ada transaksi.</p>}
              {recentTransactions.map((trx) => {
                const trxTime = new Date(trx.created_at).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
                return (
                  <div key={trx.id} className="border-l-2 border-blue-400 pl-3 py-1 mb-2">
                    <div className="flex justify-between items-center">
                      <span className="text-[10px] font-bold text-slate-400">{trx.id}</span>
                      <span className="text-[9px] text-slate-400 bg-white/50 px-1.5 py-0.5 rounded">{trxTime}</span>
                    </div>
                    <div className="flex justify-between items-center mt-0.5">
                      <span className="text-xs font-semibold text-slate-700 truncate max-w-[120px]"><i className="fa-regular fa-user mr-1 text-slate-400"></i>{trx.cashier_name}</span>
                      <span className="text-xs font-bold text-slate-800">Rp {Number(trx.total_amount).toLocaleString('id-ID')}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* KOLOM KANAN (Span 8): Pantau Stok Real-time */}
        <div className="lg:col-span-8 bg-white/70 backdrop-blur-xl border border-white/50 rounded-2xl p-4 shadow-sm flex flex-col">
          <div className="flex justify-between items-center border-b border-white/50 pb-3 mb-3 relative z-10">
            <h2 className="text-md font-bold text-slate-800"><i className="fa-solid fa-boxes-stacked text-blue-600 mr-2"></i>Pantau Stok Gudang</h2>
            <button onClick={fetchDashboardData} disabled={isLoading} className="bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold px-4 py-2 rounded-lg flex items-center gap-2 shadow-sm transition-all active:scale-95 disabled:bg-slate-400">
              <i className={`fa-solid fa-arrows-rotate ${isLoading ? 'fa-spin' : ''}`}></i> Segarkan Data
            </button>
          </div>

          <div className="flex-1 overflow-y-auto max-h-[calc(100vh-200px)] border border-white/40 rounded-xl bg-white/30 relative z-10">
            <table className="w-full text-left border-collapse text-xs">
              <thead className="bg-white/60 backdrop-blur-md border-b border-white/50 font-bold text-slate-600 sticky top-0 z-20 shadow-sm">
                <tr>
                  <th className="p-3">Nama Produk ATK</th>
                  <th className="p-3">Kategori</th>
                  <th className="p-3 text-right">Harga Jual</th>
                  <th className="p-3 text-center">Sisa Stok</th>
                </tr>
              </thead>
              <tbody className="text-slate-700 divide-y divide-white/40 font-semibold">
                {liveProducts.map(p => (
                  <tr key={p.id} className="hover:bg-white/50 transition-colors">
                    <td className="p-3 font-bold">{p.name}</td>
                    <td className="p-3 text-slate-500">{p.category}</td>
                    <td className="p-3 text-right text-slate-600">Rp {p.price.toLocaleString('id-ID')}</td>
                    <td className="p-3 text-center">
                      <span className={`px-3 py-1 rounded-full text-[11px] font-black shadow-sm border ${
                        p.stock <= 5 ? 'bg-rose-50 border-rose-200 text-rose-600 animate-pulse' : 
                        p.stock <= 15 ? 'bg-amber-50 border-amber-200 text-amber-600' : 
                        'bg-emerald-50 border-emerald-200 text-emerald-600'
                      }`}>
                        {p.stock}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
        
      </section>
    </main>
  );
}