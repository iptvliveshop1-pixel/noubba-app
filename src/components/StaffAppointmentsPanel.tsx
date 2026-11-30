'use client';

import { useState, useEffect, useCallback } from 'react';
import { toast } from 'react-hot-toast';
import { Calendar, CheckCircle2, MessageCircle, XCircle, RefreshCw, Check } from 'lucide-react';

type Props = {
  staffId: string;
  staffPin: string;
};

function formatWa(raw: string, cc = '212') {
  const digits = (raw || '').replace(/\D/g, '');
  if (!digits) return '';
  if (digits.startsWith('00')) return digits.slice(2);
  if (digits.startsWith('0')) return `${cc}${digits.slice(1)}`;
  return digits;
}

export default function StaffAppointmentsPanel({ staffId, staffPin }: Props) {
  const [appointments, setAppointments] = useState<any[]>([]);
  const [currency, setCurrency] = useState('DH');
  const [countryCode, setCountryCode] = useState('212');
  const [shopName, setShopName] = useState('');
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);

  const loadBookings = useCallback(async () => {
    if (!staffId || !staffPin) return;
    try {
      const res = await fetch('/api/staff/appointments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ staffId, pin: staffPin, action: 'list' }),
      });
      if (res.ok) {
        const data = await res.json();
        setAppointments(data.appointments || []);
        if (data.currency) setCurrency(data.currency);
        if (data.countryCode) setCountryCode(data.countryCode);
        if (data.shopName) setShopName(data.shopName);
      }
    } finally {
      setLoading(false);
    }
  }, [staffId, staffPin]);

  useEffect(() => {
    loadBookings();
    const timer = setInterval(loadBookings, 15000);
    return () => clearInterval(timer);
  }, [loadBookings]);

  const updateStatus = async (appointmentId: string, status: 'confirmed' | 'completed' | 'cancelled') => {
    setBusyId(appointmentId);
    const res = await fetch('/api/staff/appointments', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ staffId, pin: staffPin, action: 'update', appointmentId, status }),
    });
    setBusyId(null);
    if (res.ok) {
      toast.success(status === 'completed' ? 'Done!' : status === 'confirmed' ? 'Confirmed!' : 'Cancelled');
      loadBookings();
    } else {
      toast.error('Update failed');
    }
  };

  return (
    <div className="mb-6 bg-white rounded-3xl border border-slate-200/80 p-4 sm:p-5 shadow-xs">
      <div className="flex items-center justify-between mb-3.5">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center">
            <Calendar className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-sm font-black text-slate-950">Upcoming Bookings ({appointments.length})</h2>
          </div>
        </div>
        <button
          onClick={loadBookings}
          className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 transition-colors"
          title="Refresh"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
        </button>
      </div>

      {loading ? (
        <div className="py-6 text-center text-xs text-slate-400">Loading bookings...</div>
      ) : appointments.length === 0 ? (
        <div className="py-6 text-center text-xs font-medium text-slate-400 bg-slate-50 rounded-2xl">
          No upcoming appointments assigned to you yet.
        </div>
      ) : (
        <div className="space-y-3">
          {appointments.map((appt) => {
            const start = String(appt.start_time).slice(0, 5);
            const waNum = formatWa(appt.customer_phone, countryCode);
            const waUrl = waNum
              ? `https://wa.me/${waNum}?text=${encodeURIComponent(
                  `Hi ${appt.customer_name}, reminder for your appointment at ${shopName} on ${appt.appointment_date} at ${start} (#${appt.booking_code}).`
                )}`
              : null;

            return (
              <div
                key={appt.id}
                className="p-3.5 rounded-2xl border border-slate-200 bg-slate-50/70 space-y-2.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <div className="px-2.5 py-1.5 rounded-xl bg-slate-950 text-white text-center">
                      <div className="text-xs font-black">{start}</div>
                      <div className="text-[10px] opacity-75">{appt.appointment_date.slice(5)}</div>
                    </div>
                    <div>
                      <div className="font-black text-sm text-slate-950">
                        {appt.customer_name}{' '}
                        <span className="text-[10px] font-mono bg-white border border-slate-200 px-1.5 py-0.5 rounded-md text-slate-500">
                          #{appt.booking_code}
                        </span>
                      </div>
                      <div className="text-xs text-slate-600 font-medium">
                        {appt.services?.service_name || 'Standard'} •{' '}
                        <span className="font-bold text-slate-900">
                          {appt.price_snapshot} {currency}
                        </span>
                      </div>
                    </div>
                  </div>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                      appt.status === 'confirmed'
                        ? 'bg-emerald-100 text-emerald-700'
                        : 'bg-amber-100 text-amber-800'
                    }`}
                  >
                    {appt.status}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-200/70">
                  {appt.status === 'pending' && (
                    <button
                      disabled={busyId === appt.id}
                      onClick={() => updateStatus(appt.id, 'confirmed')}
                      className="px-3 py-1.5 rounded-xl bg-emerald-600 text-white text-xs font-bold flex items-center gap-1"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" /> Confirm
                    </button>
                  )}
                  <button
                    disabled={busyId === appt.id}
                    onClick={() => updateStatus(appt.id, 'completed')}
                    className="px-3 py-1.5 rounded-xl bg-slate-900 text-white text-xs font-bold flex items-center gap-1"
                  >
                    <Check className="w-3.5 h-3.5 text-amber-400" /> Complete
                  </button>
                  {waUrl && (
                    <a
                      href={waUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-3 py-1.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-bold flex items-center gap-1"
                    >
                      <MessageCircle className="w-3.5 h-3.5" /> WhatsApp
                    </a>
                  )}
                  <button
                    disabled={busyId === appt.id}
                    onClick={() => updateStatus(appt.id, 'cancelled')}
                    className="ml-auto px-2.5 py-1.5 rounded-xl text-slate-400 hover:text-red-600 text-xs font-bold flex items-center gap-1"
                  >
                    <XCircle className="w-3.5 h-3.5" /> Cancel
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}