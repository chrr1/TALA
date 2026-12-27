import { BrowserRouter, Link, Route, Routes } from 'react-router';

/**
 * Halaman fondasi sementara. Antarmuka lengkap dibangun pada fase desain
 * dan pemutar cerita; halaman ini memastikan proyek, router, dan Tailwind
 * sudah berjalan.
 */
function FoundationPage() {
  return (
    <main className="grid min-h-dvh place-items-center bg-slate-50 p-6 text-center text-slate-900">
      <div className="max-w-md space-y-3">
        <p className="text-sm font-semibold tracking-wide text-indigo-600 uppercase">ThinkTrail</p>
        <h1 className="text-3xl font-bold sm:text-4xl">Think Deeper. Decide Better.</h1>
        <p className="text-base text-slate-600">
          Media latihan berpikir kritis lewat cerita bercabang untuk siswa SMP dan SMA.
        </p>
        <p className="text-sm text-slate-500">
          Fondasi aplikasi sudah siap. Halaman dan pemutar cerita menyusul pada fase berikutnya.
        </p>
      </div>
    </main>
  );
}

function NotFoundPage() {
  return (
    <main className="grid min-h-dvh place-items-center bg-slate-50 p-6 text-center text-slate-900">
      <div className="max-w-md space-y-3">
        <p className="text-sm font-semibold tracking-wide text-indigo-600 uppercase">404</p>
        <h1 className="text-2xl font-bold sm:text-3xl">Halaman tidak ditemukan</h1>
        <p className="text-base text-slate-600">
          Alamat yang kamu buka tidak tersedia. Kembali ke beranda untuk melanjutkan.
        </p>
        <Link
          to="/"
          className="inline-flex min-h-11 items-center justify-center rounded-full bg-slate-900 px-6 text-sm font-semibold text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
        >
          Kembali ke beranda
        </Link>
      </div>
    </main>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<FoundationPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </BrowserRouter>
  );
}
