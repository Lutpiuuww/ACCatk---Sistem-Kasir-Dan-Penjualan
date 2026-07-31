"use client";
import { useState, useMemo } from 'react';
import { supabase } from '../lib/supabase'; // <-- Tambahkan import Supabase

export default function PosView({ products, setProducts, cart, setCart, search, sessionOmset, setSessionOmset, sessionTrxCount, setSessionTrxCount }) {
  const [category, setCategory] = useState('Semua');
  const [cash, setCash] = useState('');
  const [showReceipt, setShowReceipt] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false); // State untuk loading tombol
  const [lastNota, setLastNota] = useState(''); // Menyimpan ID Nota untuk dirender di struk
  
  const subtotal = cart.reduce((sum, item) => sum + (item.price * item.qty), 0);
  const change = (parseInt(cash) || 0) - subtotal;

  const filteredProducts = useMemo(() => {
    return products.filter(p => 
      (category === 'Semua' || p.category === category) && 
      p.name.toLowerCase().includes(search.toLowerCase())
    );
  }, [products, category, search]);

  const addToCart = (product) => {
    if (product.stock <= 0) return;
    setCart(prev => {
      const existing = prev.find(c => c.id === product.id);
      if (existing && existing.qty >= product.stock) return prev;
      if (existing) return prev.map(c => c.id === product.id ? { ...c, qty: c.qty + 1 } : c);
      return [...prev, { ...product, qty: 1 }];
    });
  };

  const updateQty = (id, delta) => {
    setCart(prev => prev.map(c => {
      if (c.id === id) {
        const prod = products.find(p => p.id === id);
        const newQty = c.qty + delta;
        if (newQty > 0 && newQty <= (prod?.stock || 999)) return { ...c, qty: newQty };
        if (newQty <= 0) return null;
      }
      return c;
    }).filter(Boolean));
  };

  // --- FUNGSI CHECKOUT YANG SUDAH TERHUBUNG KE SUPABASE ---
  const handleCheckout = async () => {
    if ((parseInt(cash) || 0) < subtotal) return alert("Uang tunai kurang!");
    
    setIsProcessing(true); // Ubah status tombol menjadi loading

    const notaId = "TRX-" + Math.floor(10000 + Math.random() * 90000);
    setLastNota(notaId);

    // Ambil nama kasir dari localStorage
    const savedUser = JSON.parse(localStorage.getItem('accatk_user'));
    const cashierName = savedUser ? savedUser.name : "Kasir ACCatk";

    try {
      // 1. Simpan Transaksi Induk ke tabel 'transactions'
      const { error: trxError } = await supabase.from('transactions').insert([{
        id: notaId,
        cashier_name: cashierName,
        total_amount: subtotal,
        cash_received: parseInt(cash),
        change_amount: change
      }]);

      if (trxError) throw trxError;

      // 2. Simpan Detail Item ke tabel 'transaction_items'
      const itemsToInsert = cart.map(item => ({
        transaction_id: notaId,
        product_name: item.name,
        price: item.price,
        qty: item.qty,
        subtotal: item.price * item.qty
      }));

      const { error: itemsError } = await supabase.from('transaction_items').insert(itemsToInsert);
      
      if (itemsError) throw itemsError;

      // 3. Potong stok di UI lokal
      const updatedProducts = products.map(p => {
        const inCart = cart.find(c => c.id === p.id);
        return inCart ? { ...p, stock: p.stock - inCart.qty } : p;
      });
      
      setProducts(updatedProducts);
      setSessionOmset(prev => prev + subtotal);
      setSessionTrxCount(prev => prev + 1);
      setShowReceipt(true);

    } catch (error) {
      console.error("Gagal menyimpan transaksi:", error);
      alert("Gagal menyimpan data ke database! Pastikan kredensial Supabase benar.");
    } finally {
      setIsProcessing(false); // Kembalikan status tombol
    }
  };

  const categories = ['Semua', 'Kertas & Amplop', 'Alat Tulis', 'Buku & Dokumen', 'Perlengkapan Kantor', 'Peralatan Kerja', 'Jasa & Lainnya'];

  return (
    <main className="flex-1 max-w-7xl w-full mx-auto p-4 grid grid-cols-1 lg:grid-cols-12 gap-4 overflow-hidden">
      <section className="lg:col-span-7 flex flex-col gap-4">
        {/* Dashboard Mini */}
        <div className="grid grid-cols-2 gap-3 bg-gradient-to-r from-slate-900 to-blue-950 text-white p-3.5 rounded-2xl shadow-sm">
          <div className="flex items-center gap-3">
            <div className="bg-white/10 p-2 rounded-xl text-amber-400 text-lg"><i className="fa-solid fa-wallet"></i></div>
            <div><span className="text-[10px] font-bold text-slate-400 block uppercase">Omset Sesi Ini</span><span className="text-sm font-extrabold">Rp {sessionOmset.toLocaleString('id-ID')}</span></div>
          </div>
          <div className="flex items-center gap-3 border-l border-slate-800 pl-3">
            <div className="bg-white/10 p-2 rounded-xl text-blue-400 text-lg"><i className="fa-solid fa-receipt"></i></div>
            <div><span className="text-[10px] font-bold text-slate-400 block uppercase">Struk Terlayani</span><span className="text-sm font-extrabold">{sessionTrxCount} Transaksi</span></div>
          </div>
        </div>
        
        {/* Kategori Tabs */}
        <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
          {categories.map(cat => (
            <button key={cat} onClick={() => setCategory(cat)} className={`px-4 py-2 rounded-lg text-sm font-semibold whitespace-nowrap shadow-sm transition-all ${category === cat ? 'bg-blue-600 text-white' : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'}`}>
              {cat}
            </button>
          ))}
        </div>
        
        {/* Grid Produk */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 overflow-y-auto pr-1 max-h-[calc(100vh-250px)]">
          {filteredProducts.map(p => (
            <div key={p.id} onClick={() => addToCart(p)} className={`bg-white p-3 rounded-xl border border-slate-200 shadow-sm transition-all flex flex-col justify-between ${p.stock <= 0 ? 'opacity-60 cursor-not-allowed' : 'cursor-pointer hover:-translate-y-0.5'}`}>
              <div className="flex items-start justify-between gap-2 mb-2">
                <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full ${p.color}`}>{p.category}</span>
                <span className="text-slate-400"><i className={`fa-solid ${p.icon}`}></i></span>
              </div>
              <h4 className="text-xs font-bold text-slate-700 line-clamp-2 h-8 mb-1">{p.name}</h4>
              <p className={`text-[10px] ${p.stock <= 5 ? 'text-rose-600 font-bold' : 'text-slate-400'} mb-1`}>Stok: {p.stock}</p>
              <div className="flex items-center justify-between mt-auto pt-2 border-t border-slate-100">
                <span className="text-xs font-extrabold text-blue-600">Rp {p.price.toLocaleString('id-ID')}</span>
                {p.stock <= 0 ? <span className="text-[10px] text-rose-600 font-semibold bg-rose-50 px-1.5 py-0.5 rounded">Habis</span> : <span className="text-[10px] text-emerald-600 font-semibold bg-emerald-50 px-1.5 py-0.5 rounded">Ambil</span>}
              </div>
            </div>
          ))}
        </div>
        {/* Input Jasa / Barang Manual (Kustom) */}
<div className="bg-white/70 backdrop-blur-xl p-3 rounded-xl border border-white/50 shadow-sm mt-4">
  <h3 className="text-xs font-bold text-slate-700 mb-1.5 flex items-center gap-1.5">
    <i className="fa-solid fa-keyboard text-blue-500"></i> Input Jasa / Barang Manual
  </h3>
  <form 
    onSubmit={(e) => {
      e.preventDefault();
      const name = e.target.customName.value;
      const price = parseInt(e.target.customPrice.value);
      setCart(prev => [...prev, { id: Date.now(), category: 'Kustom', name, price, stock: 999, qty: 1 }]);
      e.target.reset();
    }} 
    className="grid grid-cols-12 gap-2"
  >
    <input name="customName" type="text" placeholder="Nama Jasa..." className="col-span-6 px-3 py-1.5 border rounded-lg text-xs focus:ring-1 focus:ring-blue-500 bg-white/50" required />
    <input name="customPrice" type="number" placeholder="Harga (Rp)" className="col-span-4 px-3 py-1.5 border rounded-lg text-xs focus:ring-1 focus:ring-blue-500 bg-white/50" required min="100" />
    <button type="submit" className="col-span-2 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-lg text-xs"><i className="fa-solid fa-plus"></i></button>
  </form>
</div>
      </section>

      {/* Cart Section */}
      <section className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl shadow-sm flex flex-col max-h-[calc(100vh-110px)]">
        <div className="p-4 border-b border-slate-100 flex justify-between items-center">
          <h2 className="text-md font-bold text-slate-800"><i className="fa-solid fa-cash-register text-blue-600 mr-2"></i>Daftar Belanjaan</h2>
          <button onClick={() => setCart([])} className="text-xs text-rose-500 hover:text-rose-700 font-semibold"><i className="fa-solid fa-trash-can"></i> Kosongkan</button>
        </div>
        
        <div className="flex-1 overflow-y-auto p-4 relative min-h-[200px]">
          {cart.length === 0 ? (
            <div className="absolute inset-0 flex flex-col justify-center items-center p-4">
              <div className="w-14 h-14 bg-slate-50 rounded-full flex items-center justify-center mb-2"><i className="fa-solid fa-basket-shopping text-xl text-slate-300"></i></div>
              <p className="text-xs font-semibold text-slate-500">Belum ada barang dipilih</p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {cart.map(item => (
                <div key={item.id} className="flex items-center justify-between p-2 bg-slate-50 border border-slate-200 rounded-xl gap-2">
                  <div className="flex-1 min-w-0">
                    <h5 className="text-xs font-bold text-slate-700 truncate">{item.name}</h5>
                    <p className="text-[10px] text-slate-400">@ Rp {item.price.toLocaleString('id-ID')}</p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button onClick={() => updateQty(item.id, -1)} className="w-5 h-5 rounded bg-white border flex items-center justify-center text-xs font-bold">-</button>
                    <span className="text-xs font-extrabold w-5 text-center">{item.qty}</span>
                    <button onClick={() => updateQty(item.id, 1)} className="w-5 h-5 rounded bg-white border flex items-center justify-center text-xs font-bold">+</button>
                  </div>
                  <div className="text-right min-w-[70px]">
                    <span className="text-xs font-extrabold text-slate-700">Rp {(item.price * item.qty).toLocaleString('id-ID')}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Payment */}
        <div className="p-4 border-t border-slate-100 bg-slate-50 rounded-b-2xl">
          <div className="flex justify-between items-center mb-2"><span className="text-sm font-bold text-slate-800">Total Akhir</span><span className="text-lg font-extrabold text-blue-600">Rp {subtotal.toLocaleString('id-ID')}</span></div>
          <div className="grid grid-cols-2 gap-3 mb-3">
            <div>
              <label className="block text-[10px] font-bold text-slate-500 mb-1">BAYAR (Rp)</label>
              <input type="number" value={cash} onChange={(e) => setCash(e.target.value)} placeholder="0" className="w-full px-3 py-1.5 border rounded-lg text-sm font-bold focus:ring-1 focus:ring-blue-500" />
            </div>
            <div>
              <label className="block text-[10px] font-bold text-slate-500 mb-1">KEMBALIAN</label>
              <div className={`py-1.5 px-3 border rounded-lg text-sm font-extrabold ${change < 0 ? 'bg-rose-50 text-rose-600 border-rose-200' : 'bg-emerald-50 text-emerald-600 border-emerald-200'}`}>
                {cash === '' ? 'Rp 0' : change < 0 ? 'Kurang!' : `Rp ${change.toLocaleString('id-ID')}`}
              </div>
            </div>
          </div>
          <div className="grid grid-cols-4 gap-1.5 mb-3">
            {[subtotal, 5000, 10000, 20000, 50000, 100000].map((val, idx) => (
              <button key={idx} onClick={() => setCash(val)} className={`bg-white border hover:bg-blue-50 hover:text-blue-600 text-[10px] font-bold py-1 rounded-md ${idx === 5 ? 'col-span-3' : ''}`}>{idx === 0 ? 'Uang Pas' : `${val/1000}K`}</button>
            ))}
          </div>
          <button onClick={handleCheckout} disabled={cart.length === 0 || isProcessing} className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 text-white font-bold py-2.5 px-4 rounded-xl flex items-center justify-center gap-2 shadow-md">
            {isProcessing ? <><i className="fa-solid fa-spinner fa-spin"></i> Menyimpan ke Database...</> : <><i className="fa-solid fa-file-invoice-dollar"></i> Selesaikan & Cetak</>}
          </button>
        </div>
      </section>

      {/* Modal Struk */}
      {/* Modal Struk dengan Efek Glassmorphism */}
      {showReceipt && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-md z-50 flex items-center justify-center p-4">
          
          {/* Container Modal (Kaca Transparan) */}
          <div className="bg-white/70 backdrop-blur-2xl border border-white/50 rounded-2xl shadow-2xl max-w-sm w-full p-6 flex flex-col">
            
            {/* Area yang akan dicetak oleh printer Thermal */}
            <div id="printable-receipt" className="border-2 border-dashed border-slate-300 p-4 rounded-lg bg-white/60 text-slate-800 font-mono text-xs space-y-4">
              <div className="text-center space-y-1">
                 <h3 className="text-lg font-bold font-sans text-blue-600">ACCatk</h3>
                 <p className="text-[10px]">Fotokopi & ATK</p>
                 <div className="border-b border-dashed my-2"></div>
              </div>
              <div className="space-y-1">
                 <p className="flex justify-between"><span>No. Nota:</span> <span>{lastNota}</span></p>
                 <div className="border-b border-dashed my-2"></div>
                 <p className="flex justify-between"><span>Total:</span> <span>Rp {subtotal.toLocaleString('id-ID')}</span></p>
                 <p className="flex justify-between"><span>Tunai:</span> <span>Rp {(parseInt(cash)||0).toLocaleString('id-ID')}</span></p>
                 <p className="flex justify-between font-bold text-emerald-600"><span>Kembali:</span> <span>Rp {change.toLocaleString('id-ID')}</span></p>
              </div>
              <div className="text-center border-t border-dashed pt-3 font-sans font-bold">Terima Kasih!</div>
            </div>

            {/* Tombol-tombol (Disembunyikan saat dicetak berkat .no-print) */}
            <div className="grid grid-cols-2 gap-3 mt-5 no-print">
              <button onClick={() => { setShowReceipt(false); setCart([]); setCash(''); }} className="bg-slate-100/80 hover:bg-slate-200 text-slate-700 font-bold py-2.5 rounded-xl text-xs backdrop-blur-sm">Tutup</button>
              <button onClick={() => window.print()} className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2.5 rounded-xl text-xs shadow-md"><i className="fa-solid fa-print"></i> Cetak</button>
            </div>
            
          </div>
        </div>
      )}
    </main>
  );
}