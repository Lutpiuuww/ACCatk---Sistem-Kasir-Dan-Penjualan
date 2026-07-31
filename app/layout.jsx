import './globals.css';

export const metadata = {
  title: 'ACCatk - Sistem Kasir Next.js',
  description: 'Sistem Kasir & Penjualan Premium',
};

export default function RootLayout({ children }) {
  return (
    <html lang="id">
      <head>
        <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css" />
      </head>
      <body className="bg-slate-100 text-slate-800 min-h-screen flex flex-col antialiased">
        {children}
      </body>
    </html>
  );
}