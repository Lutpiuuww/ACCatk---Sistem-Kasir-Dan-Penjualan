# ACCatk - Sistem Kasir & Manajemen Penjualan Premium 🚀

ACCatk adalah aplikasi Point of Sales (POS) berbasis web modern yang dirancang khusus untuk operasional toko Alat Tulis Kantor (ATK), layanan fotokopi, dan percetakan. Dibangun menggunakan **Next.js**, **Tailwind CSS**, dan diintegrasikan dengan **Supabase** sebagai *cloud database* untuk pemantauan *real-time*.

Aplikasi ini dilengkapi dengan antarmuka *Glassmorphism* yang elegan, mode kasir interaktif, optimasi cetak struk kasir thermal (58mm), serta *Dashboard* eksklusif untuk *Owner* memantau performa penjualan dari mana saja.

---

## 📂 Struktur Folder Proyek

Berikut adalah arsitektur folder aplikasi Next.js (App Router) ini:

```text
accatk-pos-next/
│
├── .env.local                  # Konfigurasi Kunci & URL Database Supabase
├── .gitignore                  # Berkas yang diabaikan oleh Git
├── package.json                # Daftar dependensi dan skrip utama proyek
├── postcss.config.js           # Konfigurasi plugin PostCSS untuk Tailwind CSS
├── tailwind.config.js          # Konfigurasi kustomisasi tema Tailwind CSS
│
├── app/                        # Direktori utama Next.js App Router
│   ├── globals.css             # CSS global, animasi custom, & media query print struk
│   ├── layout.jsx              # Kerangka utama HTML aplikasi
│   └── page.jsx                # Komponen pengarah utama (Router & State Controller)
│
├── components/                 # Kumpulan Komponen UI Modular (React JSX)
│   ├── Header.jsx              # Bilah navigasi atas responsif dengan pembagian Role
│   ├── Login.jsx               # Halaman autentikasi dengan efek gradien blur
│   ├── OwnerView.jsx           # Dashboard khusus Bos/Owner (KPI, Leaderboard, & Live Stok)
│   ├── PosView.jsx             # Halaman utama kasir (Grid produk, keranjang, checkout)
│   └── ReportView.jsx          # Halaman laporan sesi kasir & manajemen CRUD produk
│
└── lib/                        # Berkas utilitas & koneksi backend
    ├── data.js                 # Data awal fallback produk ATK
    └── supabase.js             # Skrip inisialisasi klien koneksi Supabase
🛠️ Panduan Instalasi (Installation Guide)
Ikuti langkah-langkah di bawah ini untuk mengonfigurasi dan menjalankan aplikasi di komputer/server lokal:

1. Persiapan Direktori
Ekstrak atau clone repositori aplikasi ini, lalu buka aplikasi terminal (Command Prompt/PowerShell/Terminal VS Code) dan arahkan ke dalam folder proyek:

Bash
cd accatk-pos-next
2. Instalasi Modul (Dependencies)
Unduh seluruh pustaka yang dibutuhkan aplikasi dengan menjalankan perintah:

Bash
npm install
Catatan: Pastikan Node.js sudah terinstal di perangkat Anda.

3. Konfigurasi Database Supabase
Buat file baru bernama .env.local di root direktori proyek.

Masukkan kredensial dari Dashboard Supabase (Project Settings -> API):

Cuplikan kode
NEXT_PUBLIC_SUPABASE_URL=https://<ID-PROYEK-ANDA>.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=<KUNCI-ANON-ANDA>
4. Setup Skema Tabel
Jalankan query SQL skema database (tersedia di panduan skema) pada menu SQL Editor di Supabase untuk membuat tabel products, transactions, dan transaction_items beserta Row Level Security (RLS) Policy-nya.

5. Jalankan Server Lokal
Jalankan mode pengembangan (development mode):

Bash
npm run dev
Buka peramban web (Chrome/Edge/Safari) dan akses: http://localhost:3000

📖 Tata Cara Penggunaan Aplikasi
Aplikasi memiliki dua hak akses (role) utama yang akan mengubah tampilan antarmuka secara otomatis:

A. Skenario Operasional Kasir
Kredensial Login:

Username: kasir1 / kasir2 / kasir3

Password: 123

Cara Penggunaan:

Memilih Barang: Klik kategori di bagian atas atau ketik nama barang pada kolom pencarian untuk menyaring produk.

Transaksi: Klik kartu produk untuk menambahkannya ke "Daftar Belanjaan". Atur kuantitas (qty) dengan tombol + atau -. Sistem akan menolak jika stok tidak mencukupi.

Input Custom: Gunakan menu Input Jasa/Barang Manual untuk transaksi di luar katalog (misal: jasa jilid khusus).

Pembayaran: Masukkan nominal uang pelanggan pada kolom "BAYAR" atau gunakan tombol pintasan (50K, 100K, Uang Pas). Kembalian akan otomatis terhitung.

Selesaikan & Cetak: Tekan tombol Selesaikan & Cetak. Aplikasi akan memotong stok secara real-time, menyimpan nota ke Supabase, dan memunculkan pop-up struk yang dioptimalkan untuk dicetak di printer thermal (58mm).

B. Skenario Pengawasan Bos (Owner)
Kredensial Login:

Username: owner

Password: 123

Cara Penggunaan:
Saat masuk, navigasi akan langsung diarahkan ke Dashboard Bos, yang meliputi:

Top KPI Cards: Pantau "Total Pendapatan", "Total Transaksi", "Kasir Terbaik", dan "Peringatan Stok" secara instan.

Leaderboard Kasir: Analisis performa omset antara Kasir 1, 2, dan 3.

Transaksi Terakhir (Live Feed): Lacak 8 nota terakhir yang diterbitkan oleh mesin kasir secara aktual.

Pantau Stok Gudang: Tabel pergerakan stok gudang real-time. Baris akan berkedip merah jika stok menyentuh batas kritis (< 5 barang). Tekan "Segarkan Data" untuk memuat ulang status gudang tanpa me-refresh halaman peramban.

Dikembangkan dengan ❤️ menggunakan Next.js & Supabase