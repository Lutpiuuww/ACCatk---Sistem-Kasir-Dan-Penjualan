"use client";
import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';

export default function ReportView({ products, setProducts, sessionOmset, sessionTrxCount }) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({ id: null, name: '', category: 'Kertas & Amplop', price: '', stock: '' });
  
  // State untuk Laporan Bulanan & Grafik
  const [monthlyData, setMonthlyData] = useState([]);
  const [trend, setTrend] = useState({ status: 'tetap', percentage: 0, diff: 0 });
  const [isLoadingReport, setIsLoadingReport] = useState(true);

  // Ambil Data Transaksi dari Supabase untuk Grafik
  useEffect(() => {
    const fetchMonthlyReport = async () => {
      setIsLoadingReport(true);
      try {
        const { data, error } = await supabase.from('transactions').select('created_at, total_amount');
        if (error) throw error;

        // Kelompokkan data berdasarkan Bulan & Tahun
        const grouped = {};
        data.forEach(trx => {
          const date = new Date(trx.created_at);
          const monthKey = date.toLocaleDateString('id-ID', { month: 'short', year: 'numeric' }); // cth: "Jul 2026"
          const sortKey = date.getFullYear() * 100 + date.getMonth(); // Untuk mengurutkan kronologis

          if (!grouped[monthKey]) {
            grouped[monthKey] = { month: monthKey, omset: 0, trx: 0, sortKey };
          }
          grouped[monthKey].omset += Number(trx.total_amount);
          grouped[monthKey].trx += 1;
        });

        // Urutkan dari bulan terlama ke terbaru
        const sortedData = Object.values(grouped).sort((a, b) => a.sortKey - b.sortKey);
        setMonthlyData(sortedData);

        // Kalkulasi Tren (Bulan Ini vs Bulan Sebelumnya)
        if (sortedData.length >= 2) {
          const currentMonth = sortedData[sortedData.length - 1].omset;
          const previousMonth = sortedData[sortedData.length - 2].omset;
          const diff = currentMonth - previousMonth;
          const percentage = ((diff / previousMonth) * 100).toFixed(1);
          
          if (diff > 0) setTrend({ status: 'naik', percentage: Math.abs(percentage), diff: Math.abs(diff) });
          else if (diff < 0) setTrend({ status: 'turun', percentage: Math.abs(percentage), diff: Math.abs(diff) });
          else setTrend({ status: 'tetap', percentage: 0, diff: 0 });
        } else if (sortedData.length === 1) {
          // Jika baru ada 1 bulan data
          setTrend({ status: 'naik', percentage: 100, diff: sortedData[0].omset });
        }

      } catch (error) {
        console.error("Gagal memuat laporan:", error);
      } finally {
        setIsLoadingReport(false);
      }
    };

    fetchMonthlyReport();
  }, []);

  const maxOmset = monthlyData.length > 0 ? Math.max(...monthlyData.map(d => d.omset)) : 1;

  // --- Fungsi Manajemen Produk (Tetap Sama) ---
  const addStock = async (id, amount) => {
    const product = products.find(p => p.id === id);
    const newStock = product.stock + amount;
    setProducts(prev => prev.map(p => p.id === id ? { ...p, stock: newStock } : p));
    await supabase.from('products').update({ stock: newStock }).eq('id', id);
  };

  const handleDelete = async (id) => {
    if (confirm("Yakin ingin menghapus produk ini?")) {
      setProducts(prev => prev.filter(p => p.id !== id));
      await supabase.from('products').delete().eq('id', id);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const payload = {
      name: formData.name,
      category: formData.category,
      price: parseInt(formData.price),
      stock: parseInt(formData.stock),
      color: "bg-slate-100 text-slate-600",
      icon: "fa-box"
    };

    if (formData.id) {
      setProducts(prev => prev.map(p => p.id === formData.id ? { ...p, ...payload } : p));
      await supabase.from('products').update(payload).eq('id', formData.id);
    } else {
      const tempId = Date.now();
      setProducts(prev => [{ id: tempId, ...payload }, ...prev]);
      await supabase.from('products').insert([payload]);
    }
    setIsModalOpen(false);
    setFormData({ id: null, name: '', category: 'Kertas & Amplop', price: '', stock: '' });
  };

  return (
    <main className="flex-1 max-w-7xl w-full mx-auto p-4 grid grid-cols-1 lg:grid-cols-12 gap-4">
      
      {/* Kiri: Ringkasan Sesi & Grafik Tren */}
      <section className="lg:col-span-4 flex flex-col gap-4">
        {/* Laporan Sesi Hari Ini */}
        <div className="bg-white/70 backdrop-blur-xl border border-white/50 rounded-2xl p-4 shadow-sm flex flex-col gap-3">
          <h2 className="text-md font-bold text-slate-800 border-b pb-2"><i className="fa-solid fa-clock-rotate-left text-indigo-600 mr-2"></i>Sesi Berjalan</h2>
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-slate-50/50 border border-slate-200 p-3 rounded-xl text-center">
              <span className="text-[10px] font-bold text-slate-400 block">OMSET SESI INI</span>
              <span className="text-md font-extrabold text-blue-600">Rp {sessionOmset.toLocaleString('id-ID')}</span>
            </div>
            <div className="bg-slate-50/50 border border-slate-200 p-3 rounded-xl text-center">
              <span className="text-[10px] font-bold text-slate-400 block">TRX SESI INI</span>
              <span className="text-md font-extrabold text-blue-600">{sessionTrxCount}</span>
            </div>
          </div>
        </div>

        {/* Grafik Penjualan Bulanan */}
        <div className="bg-white/70 backdrop-blur-xl border border-white/50 rounded-2xl p-4 shadow-sm flex-1 flex flex-col">
          <div className="flex justify-between items-start border-b pb-2 mb-4">
            <h2 className="text-md font-bold text-slate-800"><i className="fa-solid fa-chart-column text-emerald-600 mr-2"></i>Tren Penjualan</h2>
            {trend.status !== 'tetap' && (
              <div className={`px-2 py-1 rounded-lg text-[10px] font-bold flex items-center gap-1 ${trend.status === 'naik' ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}`}>
                <i className={`fa-solid ${trend.status === 'naik' ? 'fa-arrow-trend-up' : 'fa-arrow-trend-down'}`}></i>
                {trend.percentage}%
              </div>
            )}
          </div>

          {isLoadingReport ? (
            <div className="flex-1 flex items-center justify-center text-slate-400 text-xs font-semibold animate-pulse">
              <i className="fa-solid fa-spinner fa-spin mr-2"></i> Memuat Laporan...
            </div>
          ) : monthlyData.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center text-slate-400 text-xs font-semibold">
              <i className="fa-solid fa-chart-simple text-3xl text-slate-200 mb-2"></i>
              Belum ada data transaksi
            </div>
          ) : (
            <div className="flex-1 flex flex-col justify-end mt-4">
              {/* Area Bar Chart (Tailwind Murni) */}
              <div className="flex items-end justify-around gap-2 h-32 border-b border-slate-200 pb-1">
                {monthlyData.slice(-6).map((data, idx) => {
                  const heightPercent = (data.omset / maxOmset) * 100;
                  const isCurrentMonth = idx === Math.min(monthlyData.length, 6) - 1;
                  return (
                    <div key={data.month} className="flex flex-col justify-end items-center group w-full relative h-full">
                      {/* Tooltip Hover */}
                      <div className="absolute -top-8 bg-slate-800 text-white text-[9px] font-bold px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-10">
                        Rp {data.omset.toLocaleString('id-ID')}
                      </div>
                      {/* Batang Grafik */}
                      <div 
                        style={{ height: `${heightPercent}%` }} 
                        className={`w-full max-w-[2.5rem] rounded-t-md transition-all duration-700 ${isCurrentMonth ? 'bg-blue-600 shadow-md shadow-blue-200' : 'bg-slate-300 hover:bg-blue-400'}`}
                      ></div>
                    </div>
                  );
                })}
              </div>
              {/* Label Bulan */}
              <div className="flex justify-around gap-2 mt-2">
                {monthlyData.slice(-6).map((data, idx) => (
                  <span key={data.month} className={`text-[8px] font-bold truncate ${idx === Math.min(monthlyData.length, 6) - 1 ? 'text-blue-600' : 'text-slate-400'}`}>
                    {data.month.split(' ')[0]} {/* Hanya ambil 3 huruf awal bulan */}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>
      
      {/* Kanan: Rekap Tabel Bulanan & Manajemen Stok */}
      <section className="lg:col-span-8 flex flex-col gap-4">
        
        {/* Tabel Rekap Bulanan */}
        <div className="bg-white/70 backdrop-blur-xl border border-white/50 rounded-2xl p-4 shadow-sm">
          <h2 className="text-md font-bold text-slate-800 border-b pb-2 mb-3"><i className="fa-solid fa-book-open text-amber-600 mr-2"></i>Rekap Pendapatan Per Bulan</h2>
          <div className="overflow-y-auto max-h-[150px] border border-slate-200/60 rounded-xl bg-white/30">
            <table className="w-full text-left border-collapse text-xs">
              <thead className="bg-slate-50/80 border-b font-bold text-slate-500 sticky top-0">
                <tr><th className="p-3">Periode</th><th className="p-3 text-center">Total Trx</th><th className="p-3 text-right">Total Pendapatan</th></tr>
              </thead>
              <tbody className="text-slate-700 divide-y divide-slate-100 font-semibold">
                {monthlyData.length === 0 ? (
                  <tr><td colSpan="3" className="p-4 text-center text-slate-400 font-medium italic">Data masih kosong</td></tr>
                ) : (
                  [...monthlyData].reverse().map((data) => (
                    <tr key={data.month} className="hover:bg-slate-50/50">
                      <td className="p-3 font-bold text-slate-800">{data.month}</td>
                      <td className="p-3 text-center">{data.trx} Nota</td>
                      <td className="p-3 text-right text-emerald-600 font-extrabold">Rp {data.omset.toLocaleString('id-ID')}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Manajemen Produk & Stok */}
        <div className="bg-white/70 backdrop-blur-xl border border-white/50 rounded-2xl p-4 shadow-sm flex-1 flex flex-col">
          <div className="flex justify-between items-center border-b pb-2 mb-3">
            <h2 className="text-md font-bold text-slate-800"><i className="fa-solid fa-boxes-stacked text-blue-600 mr-2"></i>Kontrol Gudang & Toko</h2>
            <button onClick={() => setIsModalOpen(true)} className="bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold px-3 py-1.5 rounded-lg flex items-center gap-1.5 shadow-sm transition-all active:scale-95">
              <i className="fa-solid fa-plus"></i> Tambah Produk
            </button>
          </div>

          <div className="flex-1 overflow-y-auto max-h-[calc(100vh-420px)] border border-slate-200/60 rounded-xl bg-white/30">
            <table className="w-full text-left border-collapse text-xs">
              <thead className="bg-slate-50/80 border-b font-bold text-slate-500 sticky top-0 z-10">
                <tr><th className="p-3">Nama Produk</th><th className="p-3 text-center">Stok</th><th className="p-3 text-center">Aksi Stok</th><th className="p-3 text-center">Kelola</th></tr>
              </thead>
              <tbody className="text-slate-700 divide-y divide-slate-100 font-semibold">
                {products.map(p => (
                  <tr key={p.id} className="hover:bg-slate-50/50">
                    <td className="p-3 font-bold">{p.name} <span className="block text-[10px] font-normal text-slate-400">{p.category} - Rp {p.price.toLocaleString('id-ID')}</span></td>
                    <td className="p-3 text-center"><span className={`px-2.5 py-1 rounded-full text-xs font-extrabold ${p.stock <= 5 ? 'bg-rose-100 text-rose-700 animate-pulse' : 'bg-slate-100 text-slate-700'}`}>{p.stock}</span></td>
                    <td className="p-3 text-center">
                      <button onClick={() => addStock(p.id, 10)} className="bg-blue-50 text-blue-600 px-2 py-1 rounded border mr-1 font-bold hover:bg-blue-100">+10</button>
                      <button onClick={() => addStock(p.id, 50)} className="bg-indigo-50 text-indigo-600 px-2 py-1 rounded border font-bold hover:bg-indigo-100">+50</button>
                    </td>
                    <td className="p-3 text-center">
                      <button onClick={() => { setFormData(p); setIsModalOpen(true); }} className="text-amber-500 hover:bg-amber-50 p-1.5 rounded mr-1 transition-colors"><i className="fa-solid fa-pen"></i></button>
                      <button onClick={() => handleDelete(p.id)} className="text-rose-500 hover:bg-rose-50 p-1.5 rounded transition-colors"><i className="fa-solid fa-trash"></i></button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Modal Tambah/Edit Produk (Glassmorphism) */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white/80 backdrop-blur-2xl rounded-2xl shadow-2xl max-w-md w-full p-6 border border-white/50 relative">
            <h3 className="text-lg font-bold text-slate-800 mb-4 border-b pb-2">{formData.id ? 'Edit Produk' : 'Tambah Produk Baru'}</h3>
            <form onSubmit={handleSubmit} className="space-y-3">
              <div><label className="block text-xs font-bold text-slate-600 mb-1">Nama Produk</label><input type="text" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="w-full px-3 py-2 border rounded-lg text-xs bg-white/50 focus:ring-2 outline-none" required /></div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Kategori</label>
                  <select value={formData.category} onChange={e => setFormData({...formData, category: e.target.value})} className="w-full px-3 py-2 border rounded-lg text-xs bg-white/50 focus:ring-2 outline-none">
                    {['Kertas & Amplop', 'Alat Tulis', 'Buku & Dokumen', 'Perlengkapan Kantor', 'Peralatan Kerja', 'Jasa & Lainnya'].map(c => <option key={c}>{c}</option>)}
                  </select>
                </div>
                <div><label className="block text-xs font-bold text-slate-600 mb-1">Harga (Rp)</label><input type="number" value={formData.price} onChange={e => setFormData({...formData, price: e.target.value})} className="w-full px-3 py-2 border rounded-lg text-xs bg-white/50 focus:ring-2 outline-none" required /></div>
              </div>
              <div><label className="block text-xs font-bold text-slate-600 mb-1">Stok Awal</label><input type="number" value={formData.stock} onChange={e => setFormData({...formData, stock: e.target.value})} className="w-full px-3 py-2 border rounded-lg text-xs bg-white/50 focus:ring-2 outline-none" required /></div>
              <div className="flex justify-end gap-2 mt-5 border-t pt-3">
                <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 bg-slate-100/80 hover:bg-slate-200 text-slate-700 font-bold rounded-xl text-xs backdrop-blur-sm">Batal</button>
                <button type="submit" className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl text-xs shadow-md">Simpan</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </main>
  );
}