'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { toast } from 'react-hot-toast';
import { CalendarX2, CheckCircle2, Phone, ArrowLeft, Globe, Loader2 } from 'lucide-react';

const translations = {
  fr: {
    title: 'Annuler votre rendez-vous',
    subtitle: 'Si vous ne pouvez plus venir, libérez ce créneau en un clic pour un autre client.',
    codeLabel: 'Code de réservation',
    last4Label: '4 derniers chiffres de votre numéro WhatsApp',
    cancelBtn: 'Confirmer l’annulation',
    cancelling: 'Annulation...',
    doneTitle: 'Créneau libéré !',
    doneDesc: 'Merci de nous avoir prévenus. Votre rendez-vous a bien été annulé.',
    rebookBtn: 'Prendre un autre rendez-vous',
    errLast4: 'Entrez exactement les 4 derniers chiffres.',
  },
  en: {
    title: 'Cancel your appointment',
    subtitle: "Can't make it? Free up your time slot in one tap so another customer can book it.",
    codeLabel: 'Booking Code',
    last4Label: 'Last 4 digits of your WhatsApp number',
    cancelBtn: 'Confirm Cancellation',
    cancelling: 'Cancelling...',
    doneTitle: 'Time Slot Freed!',
    doneDesc: 'Thank you for letting us know. Your appointment has been cancelled.',
    rebookBtn: 'Book a new time',
    errLast4: 'Please enter the exact last 4 digits of your phone.',
  },
};

export default function CancelBookingPage() {
  const params = useParams();
  const code = decodeURIComponent(String(params.code || '')).toUpperCase();

  const [lang, setLang] = useState<'fr' | 'en'>('en');
  const t = translations[lang];

  const [last4, setLast4] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [cancelledAppt, setCancelledAppt] = useState<any>(null);

  useEffect(() => {
    const saved = localStorage.getItem('noubba_lang');
    if (saved === 'fr' || saved === 'en') setLang(saved);
  }, []);

  const handleCancel = async (e: React.FormEvent) => {
    e.preventDefault();
    const digits = last4.replace(/\D/g, '');
    if (digits.length !== 4) {
      toast.error(t.errLast4);
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch('/api/appointments/cancel', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ bookingCode: code, last4: digits, action: 'cancel' }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || 'Error');
      } else {
        setCancelledAppt(data.appointment);
      }
    } catch {
      toast.error('Connection error');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-[100dvh] bg-slate-50 flex items-center justify-center p-4 font-sans relative">
      <button
        onClick={() => {
          const next = lang === 'fr' ? 'en' : 'fr';
          setLang(next);
          localStorage.setItem('noubba_lang', next);
        }}
        className="absolute top-4 right-4 px-3 py-1.5 rounded-full bg-white border border-slate-200 text-slate-800 text-xs font-bold flex items-center gap-1.5 shadow-xs"
      >
        <Globe className="w-3.5 h-3.5 text-amber-500" />
        <span className="font-mono uppercase">{lang === 'fr' ? 'EN' : 'FR'}</span>
      </button>

      <div className="bg-white w-full max-w-md rounded-3xl border border-slate-200 shadow-lg p-6 sm:p-8 text-center">
        {cancelledAppt ? (
          <>
            <div className="w-16 h-16 bg-emerald-50 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <CheckCircle2 className="w-9 h-9 text-emerald-600" />
            </div>
            <h1 className="text-2xl font-black text-slate-950">{t.doneTitle}</h1>
            <p className="text-sm text-slate-500 font-medium mt-1.5">{t.doneDesc}</p>

            <div className="mt-5 bg-slate-50 border border-slate-200 rounded-2xl p-4 text-sm space-y-1.5">
              <div className="font-black text-slate-900">{cancelledAppt.shop_name}</div>
              <div className="text-slate-600 font-medium">
                {cancelledAppt.appointment_date} • {String(cancelledAppt.start_time).slice(0, 5)}
              </div>
              <div className="font-mono text-xs text-slate-400">#{cancelledAppt.booking_code}</div>
            </div>

            {cancelledAppt.slug && (
              <Link
                href={`/book/${cancelledAppt.slug}?lang=${lang}`}
                className="mt-6 w-full py-3.5 px-5 rounded-2xl bg-slate-950 hover:bg-slate-800 text-white font-black text-sm flex items-center justify-center gap-2 transition-colors"
              >
                <ArrowLeft className="w-4 h-4 text-amber-400" />
                {t.rebookBtn}
              </Link>
            )}
          </>
        ) : (
          <>
            <div className="w-14 h-14 bg-red-50 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <CalendarX2 className="w-7 h-7 text-red-500" />
            </div>
            <h1 className="text-2xl font-black text-slate-950">{t.title}</h1>
            <p className="text-sm text-slate-500 font-medium mt-1.5">{t.subtitle}</p>

            <div className="mt-4 inline-flex items-center gap-2 px-3 py-1 rounded-xl bg-slate-100 text-xs font-bold text-slate-700">
              <span>{t.codeLabel}:</span>
              <span className="font-mono font-black text-slate-950">#{code}</span>
            </div>

            <form onSubmit={handleCancel} className="mt-6 space-y-4 text-left">
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1.5">
                  {t.last4Label}
                </label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="tel"
                    maxLength={4}
                    required
                    value={last4}
                    onChange={(e) => setLast4(e.target.value.replace(/\D/g, '').slice(0, 4))}
                    placeholder="1234"
                    className="w-full pl-10 pr-4 py-3.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-slate-950 outline-none text-base font-mono font-black tracking-[0.4em] text-center text-slate-950"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isSubmitting || last4.length !== 4}
                className="w-full py-4 rounded-2xl bg-red-600 hover:bg-red-700 disabled:opacity-40 text-white font-black text-sm flex items-center justify-center gap-2 shadow-md transition-all"
              >
                {isSubmitting && <Loader2 className="w-4 h-4 animate-spin" />}
                {isSubmitting ? t.cancelling : t.cancelBtn}
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}