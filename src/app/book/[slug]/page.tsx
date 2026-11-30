'use client';

import { useState, useEffect, useMemo, useCallback } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import { toast } from 'react-hot-toast';
import {
  Calendar,
  Clock,
  MapPin,
  Globe,
  CheckCircle2,
  User,
  Phone,
  MessageCircle,
  Sparkles,
  ArrowRight,
  ArrowLeft,
  ShieldCheck,
  CalendarPlus,
  StickyNote,
} from 'lucide-react';

const toSlug = (str: string) =>
  str
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

const DAY_KEYS = [
  'sunday',
  'monday',
  'tuesday',
  'wednesday',
  'thursday',
  'friday',
  'saturday',
] as const;

const DEFAULT_WORKING_HOURS: Record<string, any> = {
  auto_mode: false,
  monday: { open: '09:30', close: '21:30', closed: false },
  tuesday: { open: '09:30', close: '21:30', closed: false },
  wednesday: { open: '09:30', close: '21:30', closed: false },
  thursday: { open: '09:30', close: '21:30', closed: false },
  friday: { open: '15:00', close: '22:00', closed: false },
  saturday: { open: '09:30', close: '22:00', closed: false },
  sunday: { open: '10:00', close: '20:00', closed: true },
};

const translations = {
  fr: {
    notFoundTitle: 'Établissement introuvable',
    notFoundDesc: 'Ce lien de réservation est invalide ou désactivé.',
    payOnArrival: 'Paiement sur place • Sans acompte',
    seeOnMap: 'Voir sur la carte',
    walkInLink: "File d'attente en direct",
    step1: '1. Choisissez une prestation',
    step2: '2. Avec qui ? (Optionnel)',
    step3: '3. Date et créneau disponible',
    step4: '4. Vos coordonnées',
    firstAvailable: 'Premier disponible',
    noServices: 'Aucune prestation configurée pour le moment.',
    closedDay: 'Fermé ce jour-là',
    noSlots: 'Aucun créneau disponible pour cette date.',
    fullName: 'Nom complet',
    fullNamePlaceholder: 'Ex: Youssef Benali',
    phone: 'Numéro WhatsApp',
    phonePlaceholder: '06 00 00 00 00',
    notes: 'Note (optionnel)',
    notesPlaceholder: 'Précision ou demande particulière...',
    confirmBtn: 'Confirmer le rendez-vous',
    booking: 'Réservation en cours...',
    min: 'min',
    errSelectService: 'Veuillez choisir une prestation.',
    errSelectSlot: 'Veuillez sélectionner un créneau horaire.',
    errName: 'Veuillez entrer votre nom.',
    errPhone: 'Veuillez entrer un numéro de téléphone valide.',
    errSlotTaken: 'Ce créneau vient d’être réservé. Veuillez en choisir un autre.',
    errGeneric: 'Une erreur est survenue. Veuillez réessayer.',
    confirmedTitle: 'Rendez-vous réservé !',
    confirmedSubtitle: 'Votre créneau est bloqué. Cliquez ci-dessous pour envoyer votre confirmation sur WhatsApp.',
    bookingCodeLabel: 'Code de réservation',
    sendWhatsappBtn: 'Confirmer sur WhatsApp',
    addToCalendarBtn: 'Ajouter à Google Agenda',
    bookAnother: 'Prendre un autre rendez-vous',
    today: "Auj.",
    waHeader: 'Bonjour, je viens de réserver un créneau :',
    waCode: 'Code',
    waService: 'Prestation',
    waStaff: 'Professionnel',
    waDate: 'Date',
    waTime: 'Heure',
    waPrice: 'Tarif',
    waClient: 'Client',
    waNote: 'Note',
    shortDays: ['Dim', 'Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam'],
    shortMonths: ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Juin', 'Juil', 'Août', 'Sep', 'Oct', 'Nov', 'Déc'],
  },
  en: {
    notFoundTitle: 'Business Not Found',
    notFoundDesc: 'This booking link is invalid or currently disabled.',
    payOnArrival: 'Pay on Arrival • No Deposit',
    seeOnMap: 'View on map',
    walkInLink: 'Live walk-in queue',
    step1: '1. Select a Service',
    step2: '2. Choose Staff (Optional)',
    step3: '3. Pick Date & Available Time',
    step4: '4. Your Details',
    firstAvailable: 'First Available',
    noServices: 'No services have been configured yet.',
    closedDay: 'Closed on this day',
    noSlots: 'No available time slots for this date.',
    fullName: 'Full Name',
    fullNamePlaceholder: 'Ex: Alex Martin',
    phone: 'WhatsApp Number',
    phonePlaceholder: '06 00 00 00 00',
    notes: 'Note (optional)',
    notesPlaceholder: 'Any special request or details...',
    confirmBtn: 'Confirm Appointment',
    booking: 'Locking your slot...',
    min: 'min',
    errSelectService: 'Please select a service first.',
    errSelectSlot: 'Please pick an available time slot.',
    errName: 'Please enter your name.',
    errPhone: 'Please enter a valid phone number.',
    errSlotTaken: 'That slot was just taken. Please pick another time.',
    errGeneric: 'Something went wrong. Please try again.',
    confirmedTitle: 'Appointment Locked!',
    confirmedSubtitle: 'Your time slot is reserved. Tap below to send your confirmation on WhatsApp.',
    bookingCodeLabel: 'Booking Code',
    sendWhatsappBtn: 'Send Confirmation on WhatsApp',
    addToCalendarBtn: 'Add to Google Calendar',
    bookAnother: 'Book another appointment',
    today: 'Today',
    waHeader: 'Hello, I just booked an appointment:',
    waCode: 'Code',
    waService: 'Service',
    waStaff: 'Staff',
    waDate: 'Date',
    waTime: 'Time',
    waPrice: 'Price',
    waClient: 'Name',
    waNote: 'Note',
    shortDays: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
    shortMonths: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
  },
};

function toLocalDateString(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function timeToMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(':').map(Number);
  return (h || 0) * 60 + (m || 0);
}

function minutesToHHMM(totalMinutes: number): string {
  const h = Math.floor(totalMinutes / 60);
  const m = totalMinutes % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

function formatWhatsAppPhone(raw: string, countryCode = '212'): string {
  const digits = (raw || '').replace(/\D/g, '');
  if (!digits) return '';
  if (digits.startsWith('00')) return digits.slice(2);
  if (digits.startsWith('0')) return `${countryCode}${digits.slice(1)}`;
  return digits;
}

export default function PublicBookingPage() {
  const params = useParams();
  const rawSlug = decodeURIComponent((params.slug as string) || '');

  const [lang, setLang] = useState<'fr' | 'en'>('fr');
  const t = translations[lang];

  const [isLoading, setIsLoading] = useState(true);
  const [barber, setBarber] = useState<any>(null);
  const [services, setServices] = useState<any[]>([]);
  const [staffMembers, setStaffMembers] = useState<any[]>([]);

  const [selectedServiceId, setSelectedServiceId] = useState<string | null>(null);
  const [selectedStaffId, setSelectedStaffId] = useState<string | null>(null);
  const [selectedDate, setSelectedDate] = useState<string>(() => toLocalDateString(new Date()));
  const [selectedSlot, setSelectedSlot] = useState<string | null>(null);

  const [bookedAppointments, setBookedAppointments] = useState<any[]>([]);
  const [isLoadingSlots, setIsLoadingSlots] = useState(false);

  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [notes, setNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [confirmedBooking, setConfirmedBooking] = useState<any>(null);

  // Initialize language (?lang=en|fr takes priority over localStorage) & saved guest contact
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const urlLang = new URLSearchParams(window.location.search).get('lang');
    const savedLang = localStorage.getItem('noubba_lang');
    if (urlLang === 'en' || urlLang === 'fr') {
      setLang(urlLang);
      localStorage.setItem('noubba_lang', urlLang);
    } else if (savedLang === 'en' || savedLang === 'fr') {
      setLang(savedLang);
    }

    const savedName = localStorage.getItem('noubba_guest_name');
    const savedPhone = localStorage.getItem('noubba_guest_phone');
    if (savedName) setCustomerName(savedName);
    if (savedPhone) setCustomerPhone(savedPhone);
  }, []);

  const toggleLanguage = () => {
    const next = lang === 'fr' ? 'en' : 'fr';
    setLang(next);
    localStorage.setItem('noubba_lang', next);
  };

  // Load business, services, and staff
  useEffect(() => {
    const loadBusiness = async () => {
      setIsLoading(true);
      const isUUID =
        /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(rawSlug);

      let barberData: any = null;

      if (isUUID) {
        const { data } = await supabase
          .from('barbers')
          .select('*')
          .eq('id', rawSlug)
          .maybeSingle();
        barberData = data;
      } else {
        // 1) Try direct slug match
        const { data: bySlug } = await supabase
          .from('barbers')
          .select('*')
          .ilike('slug', rawSlug)
          .maybeSingle();

        barberData = bySlug;

        // 2) Fallback to shop_name slug match
        if (!barberData) {
          const target = toSlug(rawSlug);
          const { data: approved } = await supabase
            .from('barbers')
            .select('*')
            .eq('approval_status', 'approved');

          if (approved) {
            barberData = approved.find(
              (b) => toSlug(b.slug || '') === target || toSlug(b.shop_name || '') === target
            );
          }
        }
      }

      if (
        !barberData ||
        barberData.is_active === false ||
        barberData.approval_status === 'rejected' ||
        barberData.booking_enabled === false
      ) {
        setBarber(null);
        setIsLoading(false);
        return;
      }

      setBarber(barberData);

      const [{ data: svcData }, { data: staffData }] = await Promise.all([
        supabase
          .from('services')
          .select('*')
          .eq('barber_id', barberData.id)
          .order('price_dh', { ascending: true }),
        supabase
          .from('staff')
          .select('id, name, is_available')
          .eq('barber_id', barberData.id)
          .eq('is_available', true)
          .order('created_at', { ascending: true }),
      ]);

      if (svcData && svcData.length > 0) {
        setServices(svcData);
        setSelectedServiceId(svcData[0].id);
      }
      if (staffData) {
        setStaffMembers(staffData);
      }

      setIsLoading(false);
    };

    if (rawSlug) loadBusiness();
  }, [rawSlug]);

  // Fetch active appointments for the selected date
  const fetchDayAppointments = useCallback(async () => {
    if (!barber?.id || !selectedDate) return;
    setIsLoadingSlots(true);
    const { data } = await supabase
      .from('appointments')
      .select('id, staff_id, start_time, end_time, status')
      .eq('barber_id', barber.id)
      .eq('appointment_date', selectedDate)
      .in('status', ['pending', 'confirmed', 'checked_in', 'blocked']);

    setBookedAppointments(data || []);
    setIsLoadingSlots(false);
  }, [barber?.id, selectedDate]);

  useEffect(() => {
    fetchDayAppointments();
  }, [fetchDayAppointments]);

  // Build next 14 days strip
  const upcomingDays = useMemo(() => {
    const hoursConfig = barber?.working_hours || DEFAULT_WORKING_HOURS;
    const list = [];
    const base = new Date();
    for (let i = 0; i < 14; i++) {
      const d = new Date(base);
      d.setDate(base.getDate() + i);
      const dayKey = DAY_KEYS[d.getDay()];
      const schedule = hoursConfig[dayKey] || DEFAULT_WORKING_HOURS[dayKey];
      list.push({
        dateStr: toLocalDateString(d),
        dayOfWeek: d.getDay(),
        dayNum: d.getDate(),
        monthIdx: d.getMonth(),
        isToday: i === 0,
        isClosed: Boolean(schedule?.closed),
      });
    }
    return list;
  }, [barber?.working_hours]);

  const selectedService = useMemo(
    () => services.find((s) => s.id === selectedServiceId) || null,
    [services, selectedServiceId]
  );

  // Compute available time slots dynamically
  const availableSlots = useMemo(() => {
    if (!barber || !selectedDate) return { isClosed: false, slots: [] as string[] };

    const hoursConfig = barber.working_hours || DEFAULT_WORKING_HOURS;
    const [y, m, d] = selectedDate.split('-').map(Number);
    const dateObj = new Date(y, m - 1, d);
    const dayKey = DAY_KEYS[dateObj.getDay()];
    const schedule = hoursConfig[dayKey] || DEFAULT_WORKING_HOURS[dayKey];

    if (!schedule || schedule.closed || !schedule.open || !schedule.close) {
      return { isClosed: true, slots: [] as string[] };
    }

    const openMin = timeToMinutes(schedule.open);
    const closeMin = timeToMinutes(schedule.close);
    const duration = Math.max(5, Number(selectedService?.duration_minutes || 30));
    const step = Math.max(10, Number(barber.slot_interval_minutes || 30));

    const now = new Date();
    const isToday = selectedDate === toLocalDateString(now);
    const minTodayMinutes = now.getHours() * 60 + now.getMinutes() + 15;

    const totalStaff = Math.max(1, staffMembers.length);
    const slots: string[] = [];

    for (let start = openMin; start + duration <= closeMin; start += step) {
      if (isToday && start < minTodayMinutes) continue;
      const end = start + duration;

      // Find all overlapping active appointments
      const overlapping = bookedAppointments.filter((a) => {
        const aStart = timeToMinutes(String(a.start_time).slice(0, 5));
        const aEnd = timeToMinutes(String(a.end_time).slice(0, 5));
        return aStart < end && aEnd > start;
      });

      let isBlocked = false;
      if (selectedStaffId) {
        // Blocked if this staff member is busy OR there is a shop-wide block (staff_id === null)
        isBlocked = overlapping.some(
          (a) => a.staff_id === null || a.staff_id === selectedStaffId
        );
      } else if (staffMembers.length > 1) {
        // Blocked if there is a shop-wide block OR all staff members are booked in this window
        const hasShopWide = overlapping.some((a) => a.staff_id === null);
        const busyStaffIds = new Set(overlapping.map((a) => a.staff_id).filter(Boolean));
        isBlocked = hasShopWide || busyStaffIds.size >= totalStaff;
      } else {
        isBlocked = overlapping.length > 0;
      }

      if (!isBlocked) {
        slots.push(minutesToHHMM(start));
      }
    }

    return { isClosed: false, slots };
  }, [barber, selectedDate, selectedService, selectedStaffId, staffMembers, bookedAppointments]);

  // Clear selected slot if it is no longer available
  useEffect(() => {
    if (selectedSlot && !availableSlots.slots.includes(selectedSlot)) {
      setSelectedSlot(null);
    }
  }, [availableSlots.slots, selectedSlot]);

  const handleConfirmBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!barber) return;
    if (!selectedService) {
      toast.error(t.errSelectService);
      return;
    }
    if (!selectedSlot) {
      toast.error(t.errSelectSlot);
      return;
    }
    if (!customerName.trim()) {
      toast.error(t.errName);
      return;
    }
    const cleanDigits = customerPhone.replace(/\D/g, '');
    if (cleanDigits.length < 8) {
      toast.error(t.errPhone);
      return;
    }

    setIsSubmitting(true);
    localStorage.setItem('noubba_guest_name', customerName.trim());
    localStorage.setItem('noubba_guest_phone', customerPhone.trim());

    const { data, error } = await supabase.rpc('create_appointment_atomic', {
      p_barber_id: barber.id,
      p_staff_id: selectedStaffId,
      p_service_id: selectedService.id,
      p_customer_id: null,
      p_customer_name: customerName.trim(),
      p_customer_phone: customerPhone.trim(),
      p_appointment_date: selectedDate,
      p_start_time: `${selectedSlot}:00`,
      p_duration_minutes: Number(selectedService.duration_minutes || 30),
      p_price_snapshot: Number(selectedService.price_dh || 0),
      p_notes: notes.trim() || null,
      p_status: 'pending',
    });

    setIsSubmitting(false);

    if (error) {
      if (error.message?.includes('SLOT_ALREADY_TAKEN') || error.code === '23505') {
        toast.error(t.errSlotTaken);
        fetchDayAppointments();
      } else {
        toast.error(t.errGeneric);
      }
      return;
    }

    const staffName =
      staffMembers.find((s) => s.id === selectedStaffId)?.name || t.firstAvailable;

    setConfirmedBooking({
      ...data,
      serviceName: selectedService.service_name,
      staffName,
      currency: barber.currency || 'DH',
    });
    fetchDayAppointments();
  };

  // Build WhatsApp & Google Calendar URLs for confirmed booking
  const buildWhatsAppUrl = () => {
    if (!confirmedBooking || !barber) return '#';
    const ownerWa = formatWhatsAppPhone(barber.owner_phone || '', barber.country_code || '212');
    const lines = [
      t.waHeader,
      `• ${t.waCode}: #${confirmedBooking.booking_code}`,
      `• ${t.waService}: ${confirmedBooking.serviceName}`,
      `• ${t.waStaff}: ${confirmedBooking.staffName}`,
      `• ${t.waDate}: ${confirmedBooking.appointment_date}`,
      `• ${t.waTime}: ${String(confirmedBooking.start_time).slice(0, 5)}`,
      `• ${t.waPrice}: ${confirmedBooking.price_snapshot} ${confirmedBooking.currency}`,
      `• ${t.waClient}: ${confirmedBooking.customer_name} (${confirmedBooking.customer_phone})`,
    ];
    if (confirmedBooking.notes) {
      lines.push(`• ${t.waNote}: ${confirmedBooking.notes}`);
    }
    const text = encodeURIComponent(lines.join('\n'));
    return `https://wa.me/${ownerWa}?text=${text}`;
  };

  const buildGoogleCalendarUrl = () => {
    if (!confirmedBooking || !barber) return '#';
    const dateCompact = String(confirmedBooking.appointment_date).replace(/-/g, '');
    const startCompact = String(confirmedBooking.start_time).slice(0, 5).replace(':', '') + '00';
    const endCompact = String(confirmedBooking.end_time).slice(0, 5).replace(':', '') + '00';
    const title = encodeURIComponent(`${confirmedBooking.serviceName} — ${barber.shop_name}`);
    const details = encodeURIComponent(
      `${t.waCode}: #${confirmedBooking.booking_code}\n${t.waPrice}: ${confirmedBooking.price_snapshot} ${confirmedBooking.currency}`
    );
    const location = encodeURIComponent(barber.location || barber.shop_name);
    return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${title}&dates=${dateCompact}T${startCompact}/${dateCompact}T${endCompact}&details=${details}&location=${location}`;
  };

  if (isLoading) {
    return (
      <div className="min-h-[100dvh] bg-zinc-50 flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-zinc-900/20 border-t-zinc-900 rounded-full animate-spin" />
      </div>
    );
  }

  if (!barber) {
    return (
      <div className="min-h-[100dvh] bg-zinc-50 flex items-center justify-center p-6 text-center">
        <div className="bg-white p-8 rounded-3xl shadow-sm border border-zinc-200 max-w-sm w-full">
          <div className="w-16 h-16 bg-red-50 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <Calendar className="w-8 h-8 text-red-400" />
          </div>
          <h1 className="text-xl font-black text-zinc-900 mb-2">{t.notFoundTitle}</h1>
          <p className="text-zinc-500 font-medium text-sm">{t.notFoundDesc}</p>
        </div>
      </div>
    );
  }

  const currency = barber.currency || 'DH';

  // SUCCESS / WHATSAPP CONFIRMATION VIEW
  if (confirmedBooking) {
    return (
      <div className="min-h-[100dvh] bg-zinc-50 flex items-center justify-center p-4 font-sans">
        <div className="bg-white w-full max-w-md rounded-3xl shadow-xl border border-zinc-200/80 p-6 sm:p-8 text-center">
          <div className="w-16 h-16 bg-emerald-50 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <CheckCircle2 className="w-9 h-9 text-emerald-600" />
          </div>

          <h1 className="text-2xl font-black text-zinc-950">{t.confirmedTitle}</h1>
          <p className="text-zinc-500 text-sm font-medium mt-1.5">{t.confirmedSubtitle}</p>

          <div className="mt-5 bg-zinc-50 border border-zinc-200 rounded-2xl p-4 text-left space-y-2.5 text-sm">
            <div className="flex items-center justify-between pb-2 border-b border-zinc-200">
              <span className="text-zinc-500 font-medium">{t.bookingCodeLabel}</span>
              <span className="font-mono font-black text-zinc-950 tracking-wider bg-amber-100 px-2.5 py-0.5 rounded-lg">
                #{confirmedBooking.booking_code}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-zinc-500">{t.waService}</span>
              <span className="font-bold text-zinc-900">{confirmedBooking.serviceName}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-zinc-500">{t.waDate}</span>
              <span className="font-bold text-zinc-900">{confirmedBooking.appointment_date}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-zinc-500">{t.waTime}</span>
              <span className="font-bold text-zinc-900">
                {String(confirmedBooking.start_time).slice(0, 5)} –{' '}
                {String(confirmedBooking.end_time).slice(0, 5)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-zinc-500">{t.waPrice}</span>
              <span className="font-black text-zinc-950">
                {confirmedBooking.price_snapshot} {confirmedBooking.currency}
              </span>
            </div>
          </div>

          <div className="mt-6 space-y-3">
            {barber.owner_phone && (
              <a
                href={buildWhatsAppUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-3.5 px-5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm flex items-center justify-center gap-2 shadow-lg shadow-emerald-600/20 transition-all active:scale-[0.98]"
              >
                <MessageCircle className="w-5 h-5" />
                {t.sendWhatsappBtn}
              </a>
            )}

            <a
              href={buildGoogleCalendarUrl()}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full py-3 px-5 rounded-2xl bg-zinc-900 hover:bg-zinc-800 text-white font-bold text-sm flex items-center justify-center gap-2 transition-all active:scale-[0.98]"
            >
              <CalendarPlus className="w-4 h-4 text-amber-400" />
              {t.addToCalendarBtn}
            </a>

            <button
              onClick={() => {
                setConfirmedBooking(null);
                setSelectedSlot(null);
                setNotes('');
              }}
              className="w-full py-2.5 text-zinc-500 hover:text-zinc-900 font-semibold text-xs flex items-center justify-center gap-1.5 transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              {t.bookAnother}
            </button>
          </div>
        </div>
      </div>
    );
  }

  // MAIN BOOKING FLOW
  return (
    <div className="min-h-[100dvh] bg-zinc-50 font-sans pb-16">
      {/* DARK HEADER */}
      <header className="bg-zinc-950 text-white pt-10 pb-14 px-5 relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,_var(--tw-gradient-stops))] from-zinc-800/40 via-zinc-950 to-zinc-950" />

        <button
          onClick={toggleLanguage}
          className="absolute top-4 right-4 z-20 px-3 py-1.5 rounded-full bg-zinc-900/80 border border-zinc-700/60 text-white text-xs font-bold flex items-center gap-1.5 hover:bg-zinc-800 transition-all"
        >
          <Globe className="w-3.5 h-3.5 text-amber-400" />
          <span className="uppercase font-mono">{lang === 'fr' ? 'EN 🇬🇧' : 'FR 🇫🇷'}</span>
        </button>

        <div className="relative z-10 max-w-lg mx-auto flex flex-col items-center text-center">
          {barber.profile_image_url ? (
            <img
              src={barber.profile_image_url}
              alt={barber.shop_name}
              className="w-20 h-20 rounded-2xl object-cover border-2 border-zinc-700 shadow-lg mb-3"
            />
          ) : (
            <div className="w-20 h-20 rounded-2xl bg-zinc-800 border-2 border-zinc-700 flex items-center justify-center text-2xl font-black text-amber-400 mb-3">
              {(barber.shop_name || 'N').charAt(0).toUpperCase()}
            </div>
          )}

          <h1 className="text-2xl font-black tracking-tight">{barber.shop_name}</h1>

          <div className="mt-2.5 flex flex-wrap items-center justify-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs font-semibold">
              <ShieldCheck className="w-3.5 h-3.5" />
              {t.payOnArrival}
            </span>

            {barber.location && (
              <a
                href={barber.location}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-zinc-800/80 border border-zinc-700 text-zinc-200 hover:text-white text-xs font-semibold transition-colors"
              >
                <MapPin className="w-3.5 h-3.5 text-amber-400" />
                {t.seeOnMap}
              </a>
            )}
          </div>
        </div>
      </header>

      {/* FORM CONTAINER */}
      <main className="max-w-lg mx-auto px-4 -mt-7 relative z-20 space-y-5">
        <form onSubmit={handleConfirmBooking} className="space-y-5">
          {/* STEP 1: SERVICES */}
          <section className="bg-white rounded-3xl shadow-sm border border-zinc-200/80 p-5">
            <h2 className="text-sm font-black text-zinc-900 uppercase tracking-wider mb-3.5 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-amber-500" />
              {t.step1}
            </h2>

            {services.length === 0 ? (
              <p className="text-sm text-zinc-500 py-2">{t.noServices}</p>
            ) : (
              <div className="space-y-2.5">
                {services.map((svc) => {
                  const active = selectedServiceId === svc.id;
                  return (
                    <button
                      type="button"
                      key={svc.id}
                      onClick={() => setSelectedServiceId(svc.id)}
                      className={`w-full text-left p-3.5 rounded-2xl border-2 transition-all flex items-center justify-between gap-3 ${
                        active
                          ? 'border-zinc-950 bg-zinc-950 text-white shadow-md'
                          : 'border-zinc-200 bg-white hover:border-zinc-300 text-zinc-900'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        {svc.image_url && (
                          <img
                            src={svc.image_url}
                            alt={svc.service_name}
                            className="w-11 h-11 rounded-xl object-cover shrink-0"
                          />
                        )}
                        <div className="min-w-0">
                          <div className="font-bold text-sm truncate">{svc.service_name}</div>
                          <div
                            className={`text-xs mt-0.5 flex items-center gap-1 ${
                              active ? 'text-zinc-300' : 'text-zinc-500'
                            }`}
                          >
                            <Clock className="w-3 h-3" />
                            {svc.duration_minutes} {t.min}
                          </div>
                        </div>
                      </div>
                      <div className="font-black text-sm shrink-0">
                        {svc.price_dh} {currency}
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </section>

          {/* STEP 2: STAFF (ONLY SHOWN IF SHOP HAS STAFF) */}
          {staffMembers.length > 0 && (
            <section className="bg-white rounded-3xl shadow-sm border border-zinc-200/80 p-5">
              <h2 className="text-sm font-black text-zinc-900 uppercase tracking-wider mb-3.5 flex items-center gap-2">
                <User className="w-4 h-4 text-amber-500" />
                {t.step2}
              </h2>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedStaffId(null)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition-all ${
                    selectedStaffId === null
                      ? 'bg-zinc-950 text-white border-zinc-950'
                      : 'bg-zinc-50 text-zinc-700 border-zinc-200 hover:border-zinc-400'
                  }`}
                >
                  {t.firstAvailable}
                </button>
                {staffMembers.map((st) => (
                  <button
                    type="button"
                    key={st.id}
                    onClick={() => setSelectedStaffId(st.id)}
                    className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition-all ${
                      selectedStaffId === st.id
                        ? 'bg-zinc-950 text-white border-zinc-950'
                        : 'bg-zinc-50 text-zinc-700 border-zinc-200 hover:border-zinc-400'
                    }`}
                  >
                    {st.name}
                  </button>
                ))}
              </div>
            </section>
          )}

          {/* STEP 3: DATE & TIME SLOTS */}
          <section className="bg-white rounded-3xl shadow-sm border border-zinc-200/80 p-5">
            <h2 className="text-sm font-black text-zinc-900 uppercase tracking-wider mb-3.5 flex items-center gap-2">
              <Calendar className="w-4 h-4 text-amber-500" />
              {t.step3}
            </h2>

            {/* 14-day horizontal scroller */}
            <div className="flex gap-2 overflow-x-auto pb-2 -mx-1 px-1">
              {upcomingDays.map((day) => {
                const active = selectedDate === day.dateStr;
                return (
                  <button
                    type="button"
                    key={day.dateStr}
                    onClick={() => {
                      setSelectedDate(day.dateStr);
                      setSelectedSlot(null);
                    }}
                    className={`shrink-0 w-16 py-2.5 rounded-2xl border text-center transition-all ${
                      active
                        ? 'bg-zinc-950 text-white border-zinc-950 shadow-md'
                        : day.isClosed
                          ? 'bg-zinc-100 text-zinc-400 border-zinc-200'
                          : 'bg-white text-zinc-800 border-zinc-200 hover:border-zinc-400'
                    }`}
                  >
                    <div className="text-[10px] font-bold uppercase opacity-75">
                      {day.isToday ? t.today : t.shortDays[day.dayOfWeek]}
                    </div>
                    <div className="text-lg font-black leading-tight mt-0.5">{day.dayNum}</div>
                    <div className="text-[10px] font-semibold opacity-70">
                      {t.shortMonths[day.monthIdx]}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Time Slots Grid */}
            <div className="mt-4">
              {isLoadingSlots ? (
                <div className="py-6 flex justify-center">
                  <div className="w-6 h-6 border-2 border-zinc-300 border-t-zinc-900 rounded-full animate-spin" />
                </div>
              ) : availableSlots.isClosed ? (
                <p className="text-sm text-zinc-500 text-center py-4 bg-zinc-50 rounded-2xl">
                  {t.closedDay}
                </p>
              ) : availableSlots.slots.length === 0 ? (
                <p className="text-sm text-zinc-500 text-center py-4 bg-zinc-50 rounded-2xl">
                  {t.noSlots}
                </p>
              ) : (
                <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                  {availableSlots.slots.map((slot) => {
                    const active = selectedSlot === slot;
                    return (
                      <button
                        type="button"
                        key={slot}
                        onClick={() => setSelectedSlot(slot)}
                        className={`py-2.5 rounded-xl text-sm font-bold border transition-all ${
                          active
                            ? 'bg-amber-400 text-zinc-950 border-amber-500 shadow-sm'
                            : 'bg-zinc-50 text-zinc-800 border-zinc-200 hover:border-zinc-400'
                        }`}
                      >
                        {slot}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </section>

          {/* STEP 4: CUSTOMER DETAILS */}
          <section className="bg-white rounded-3xl shadow-sm border border-zinc-200/80 p-5 space-y-3.5">
            <h2 className="text-sm font-black text-zinc-900 uppercase tracking-wider flex items-center gap-2">
              <Phone className="w-4 h-4 text-amber-500" />
              {t.step4}
            </h2>

            <div>
              <label className="block text-xs font-bold text-zinc-600 mb-1">{t.fullName}</label>
              <div className="relative">
                <User className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder={t.fullNamePlaceholder}
                  className="w-full pl-10 pr-4 py-3 rounded-xl border border-zinc-200 bg-zinc-50 focus:bg-white focus:border-zinc-900 outline-none text-sm font-medium text-zinc-900"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-zinc-600 mb-1">{t.phone}</label>
              <div className="relative">
                <Phone className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="tel"
                  required
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  placeholder={t.phonePlaceholder}
                  className="w-full pl-10 pr-4 py-3 rounded-xl border border-zinc-200 bg-zinc-50 focus:bg-white focus:border-zinc-900 outline-none text-sm font-medium text-zinc-900"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-zinc-600 mb-1">{t.notes}</label>
              <div className="relative">
                <StickyNote className="w-4 h-4 text-zinc-400 absolute left-3.5 top-3.5" />
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder={t.notesPlaceholder}
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-zinc-200 bg-zinc-50 focus:bg-white focus:border-zinc-900 outline-none text-sm font-medium text-zinc-900 resize-none"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting || !selectedService || !selectedSlot}
              className="w-full py-4 rounded-2xl bg-zinc-950 hover:bg-zinc-800 disabled:opacity-40 text-white font-black text-sm flex items-center justify-center gap-2 shadow-lg transition-all active:scale-[0.98]"
            >
              {isSubmitting ? t.booking : t.confirmBtn}
              {!isSubmitting && <ArrowRight className="w-4 h-4 text-amber-400" />}
            </button>
          </section>
        </form>

        {/* Link back to live walk-in queue */}
        <div className="text-center pt-1">
          <Link
            href={`/q/${barber.id}`}
            className="text-xs font-bold text-zinc-500 hover:text-zinc-900 underline underline-offset-4"
          >
            {t.walkInLink}
          </Link>
        </div>
      </main>
    </div>
  );
}