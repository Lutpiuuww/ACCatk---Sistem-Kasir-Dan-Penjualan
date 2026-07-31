"use client";
import { useState, useEffect } from 'react';
import Login from '../components/Login';
import Header from '../components/Header';
import PosView from '../components/PosView';
import ReportView from '../components/ReportView';
import OwnerView from '../components/OwnerView'; // Import komponen Owner
import { initialProducts } from '../lib/data';

export default function Home() {
  const [user, setUser] = useState(null);
  const [activeTab, setActiveTab] = useState('pos');
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState([]);
  const [search, setSearch] = useState('');
  
  const [sessionOmset, setSessionOmset] = useState(0);
  const [sessionTrxCount, setSessionTrxCount] = useState(0);

  useEffect(() => {
    const savedUser = localStorage.getItem('accatk_user');
    if (savedUser) {
      const parsedUser = JSON.parse(savedUser);
      setUser(parsedUser);
      // Arahkan ke tab khusus jika rolenya adalah owner
      if (parsedUser.role === 'owner') {
        setActiveTab('owner_dashboard');
      }
    }
    
    const savedProducts = localStorage.getItem('accatk_products');
    if (savedProducts) setProducts(JSON.parse(savedProducts));
    else setProducts(initialProducts);
  }, []);

  useEffect(() => {
    if (products.length > 0) localStorage.setItem('accatk_products', JSON.stringify(products));
  }, [products]);

  const handleLogout = () => {
    setUser(null);
    setActiveTab('pos'); // Kembalikan state default saat logout
    localStorage.removeItem('accatk_user');
  };

  if (!user) return <Login onLogin={(u) => { 
    setUser(u); 
    localStorage.setItem('accatk_user', JSON.stringify(u)); 
    if(u.role === 'owner') setActiveTab('owner_dashboard');
  }} />;

  return (
    <div className="flex flex-col min-h-screen w-full relative">
      {/* Background ornamen untuk memperkuat efek glassmorphism */}
      <div className="fixed top-0 left-0 w-full h-full overflow-hidden -z-10 bg-slate-50 pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-96 h-96 bg-blue-400/10 rounded-full blur-3xl"></div>
        <div className="absolute bottom-[-10%] right-[-5%] w-80 h-80 bg-emerald-400/10 rounded-full blur-3xl"></div>
      </div>

      <Header user={user} onLogout={handleLogout} activeTab={activeTab} setActiveTab={setActiveTab} search={search} setSearch={setSearch} />
      
      {/* Pembagian Tampilan Berdasarkan Role & Tab Aktif */}
      {activeTab === 'pos' && user?.role !== 'owner' && (
        <PosView products={products} setProducts={setProducts} cart={cart} setCart={setCart} search={search} sessionOmset={sessionOmset} setSessionOmset={setSessionOmset} sessionTrxCount={sessionTrxCount} setSessionTrxCount={setSessionTrxCount} />
      )}
      
      {activeTab === 'report' && user?.role !== 'owner' && (
        <ReportView products={products} setProducts={setProducts} sessionOmset={sessionOmset} sessionTrxCount={sessionTrxCount} />
      )}

      {activeTab === 'owner_dashboard' && user?.role === 'owner' && (
        <OwnerView />
      )}
    </div>
  );
}