import Link from 'next/link';
import { Calendar, ArrowLeft } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="min-h-[100dvh] bg-slate-50 flex items-center justify-center p-6 font-sans text-center">
      <div className="bg-white border border-slate-200 rounded-3xl p-8 max-w-sm w-full shadow-sm">
        <div className="w-14 h-14 bg-slate-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
          <Calendar className="w-7 h-7 text-slate-500" />
        </div>
        <h1 className="text-xl font-black text-slate-950 mb-2">Page Not Found</h1>
        <p className="text-sm text-slate-500 font-medium mb-6">
          This link is invalid or the page no longer exists.
        </p>
        <Link
          href="/"
          className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl bg-slate-950 text-white text-sm font-bold hover:bg-slate-800 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Noubba
        </Link>
      </div>
    </div>
  );
}