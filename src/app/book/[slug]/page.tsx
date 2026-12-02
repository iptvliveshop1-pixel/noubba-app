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
  Sun,
  Sunset,
  Moon,
  Check,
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
    walkInLink: "Accéder à la file d'attente en direct",
    step1Tab: 'Prestation',
    step2Tab: 'Date & Heure',
    step3Tab: 'Confirmation',
    chooseService: 'Choisissez une prestation',
    chooseStaff: 'Choisissez un membre (optionnel)',
    chooseDate: 'Sélectionnez une date',
    chooseTime: 'Choisissez un créneau',
    yourDetails: 'Finalisez votre réservation',
    defaultServiceName: 'Rendez-vous standard',
    firstAvailable: 'Premier disponible',
    closedDay: 'Fermé ce jour-là',
    noSlots: 'Aucun créneau disponible pour cette date.',
    morning: 'Matin',
    afternoon: 'Après-midi',
    evening: 'Soir',
    summaryTitle: 'Récapitulatif',
    totalLabel: 'Total sur place',
    notSelected: 'Non sélectionné',
    continueBtn: 'Continuer',
    backBtn: 'Retour',
    fullName: 'Nom complet',
    fullNamePlaceholder: 'Ex: Youssef Benali',
    phone: 'Numéro WhatsApp',
    phonePlaceholder: '06 00 00 00 00',
    notes: 'Note (optionnel)',
    notesPlaceholder: 'Précision ou demande particulière...',
    confirmBtn: 'Confirmer le rendez-vous',
    booking: 'Réservation en cours...',
    min: 'min',
    errSelectSlot: 'Veuillez sélectionner un créneau horaire.',
    errName: 'Veuillez entrer votre nom.',
    errPhone: 'Veuillez entrer un numéro de téléphone valide.',
    errSlotTaken: 'Ce créneau vient d’être réservé. Veuillez en choisir un autre.',
    errGeneric: 'Une erreur est survenue. Veuillez réessayer.',
    confirmedTitle: 'Rendez-vous confirmé !',
    confirmedSubtitle:
      'Votre créneau est réservé. Envoyez votre récapitulatif sur WhatsApp pour finaliser.',
    bookingCodeLabel: 'Code de réservation',
    sendWhatsappBtn: 'Envoyer sur WhatsApp',
    addToCalendarBtn: 'Ajouter à Google Agenda',
    bookAnother: 'Prendre un autre rendez-vous',
    today: 'Auj.',
    waHeader: 'Bonjour, je viens de réserver un créneau :',
    waCode: 'Code',
    waService: 'Prestation',
    waStaff: 'Membre',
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
    seeOnMap: 'Directions',
    walkInLink: 'Switch to live walk-in queue',
    step1Tab: 'Service',
    step2Tab: 'Date & Time',
    step3Tab: 'Confirm',
    chooseService: 'Select a service',
    chooseStaff: 'Choose team member (optional)',
    chooseDate: 'Pick a date',
    chooseTime: 'Pick an available time',
    yourDetails: 'Complete your booking',
    defaultServiceName: 'Standard Appointment',
    firstAvailable: 'First Available',
    closedDay: 'Closed on this day',
    noSlots: 'No available time slots for this date.',
    morning: 'Morning',
    afternoon: 'Afternoon',
    evening: 'Evening',
    summaryTitle: 'Booking Summary',
    totalLabel: 'Due on arrival',
    notSelected: 'Not selected yet',
    continueBtn: 'Continue',
    backBtn: 'Back',
    fullName: 'Full Name',
    fullNamePlaceholder: 'Ex: Alex Martin',
    phone: 'WhatsApp Number',
    phonePlaceholder: '+1 555 000 0000 or 06 00 00 00 00',
    notes: 'Note (optional)',
    notesPlaceholder: 'Any special request or details...',
    confirmBtn: 'Confirm Appointment',
    booking: 'Locking your slot...',
    min: 'min',
    errSelectSlot: 'Please pick an available time slot.',
    errName: 'Please enter your name.',
    errPhone: 'Please enter a valid phone number.',
    errSlotTaken: 'That slot was just taken. Please pick another time.',
    errGeneric: 'Something went wrong. Please try again.',
    confirmedTitle: 'Appointment Booked!',
    confirmedSubtitle:
      'Your time slot is reserved. Tap below to send your confirmation on WhatsApp.',
    bookingCodeLabel: 'Booking Code',
    sendWhatsappBtn: 'Confirm on WhatsApp',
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
  const wrapped = ((totalMinutes % 1440) + 1440) % 1440;
  const h = Math.floor(wrapped / 60);
  const m = wrapped % 60;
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
  let rawSlug = '';
  try {
    rawSlug = decodeURIComponent((params.slug as string) || '');
  } catch {
    rawSlug = (params.slug as string) || '';
  }

  const [lang, setLang] = useState<'fr' | 'en'>('fr');
  const t = translations[lang];

  const [step, setStep] = useState<1 | 2 | 3>(1);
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

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const urlLang = new URLSearchParams(window.location.search).get('lang');
    const savedLang = localStorage.getItem('noubba_lang');
    if (urlLang === 'en' || urlLang === 'fr') {
      setLang(urlLang);
      localStorage.setItem('noubba_lang', urlLang);
    } else if (savedLang === 'en' || savedLang === 'fr') {
      setLang(savedLang);
    } else if (navigator.language?.toLowerCase().startsWith('en')) {
      setLang('en');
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

  useEffect(() => {
    const loadBusiness = async () => {
      setIsLoading(true);
      const isUUID =
        /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(rawSlug);

      let barberData: any = null;
      if (isUUID) {
        const { data } = await supabase.from('barbers').select('id, shop_name, owner_phone, location, profile_image_url, working_hours, slug, currency, country_code, slot_interval_minutes, booking_enabled, queue_enabled, is_active, approval_status').eq('id', rawSlug).maybeSingle();
        barberData = data;
      } else {
        const { data: bySlug } = await supabase
          .from('barbers')
          .select('id, shop_name, owner_phone, location, profile_image_url, working_hours, slug, currency, country_code, slot_interval_minutes, booking_enabled, queue_enabled, is_active, approval_status')
          .eq('slug', rawSlug.toLowerCase())
          .maybeSingle();
        barberData = bySlug;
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
      } else {
        // If no services configured, jump straight to Date & Time
        setStep(2);
      }
      if (staffData) setStaffMembers(staffData);

      setIsLoading(false);
    };

    if (rawSlug) loadBusiness();
  }, [rawSlug]);

  const fetchDayAppointments = useCallback(async () => {
    if (!barber?.id || !selectedDate) return;
    setIsLoadingSlots(true);
    const { data } = await supabase.rpc('get_booked_slots', {
      p_barber_id: barber.id,
      p_appointment_date: selectedDate,
    });
    setBookedAppointments(data || []);
    setIsLoadingSlots(false);
  }, [barber?.id, selectedDate]);

  useEffect(() => {
    fetchDayAppointments();
  }, [fetchDayAppointments]);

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

  const selectedStaffName = useMemo(
    () => staffMembers.find((s) => s.id === selectedStaffId)?.name || t.firstAvailable,
    [staffMembers, selectedStaffId, t.firstAvailable]
  );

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
    let closeMin = timeToMinutes(schedule.close);
    if (closeMin <= openMin) closeMin += 1440;
    const duration = Math.max(5, Number(selectedService?.duration_minutes || 30));
    const stepMin = Math.max(10, Number(barber.slot_interval_minutes || 30));

    const now = new Date();
    const isToday = selectedDate === toLocalDateString(now);
    const minTodayMinutes = now.getHours() * 60 + now.getMinutes() + 15;
    const totalStaff = Math.max(1, staffMembers.length);
    const slots: string[] = [];

    for (let start = openMin; start + duration <= closeMin; start += stepMin) {
      if (isToday && start < minTodayMinutes) continue;
      const end = start + duration;

      const overlapping = bookedAppointments.filter((a) => {
        const aStart = timeToMinutes(String(a.start_time).slice(0, 5));
        const aEnd = timeToMinutes(String(a.end_time).slice(0, 5));
        return aStart < end && aEnd > start;
      });

      let isBlocked = false;
      if (staffMembers.length > 1) {
        const hasShopWide = overlapping.some((a) => a.staff_id === null);
        const busyStaffIds = new Set(overlapping.map((a) => a.staff_id).filter(Boolean));
        isBlocked = hasShopWide || busyStaffIds.size >= totalStaff;
      } else {
        isBlocked = overlapping.length > 0;
      }

      if (!isBlocked) slots.push(minutesToHHMM(start));
    }

    return { isClosed: false, slots };
  }, [barber, selectedDate, selectedService, selectedStaffId, staffMembers, bookedAppointments]);

  const groupedSlots = useMemo(() => {
    const morning: string[] = [];
    const afternoon: string[] = [];
    const evening: string[] = [];
    availableSlots.slots.forEach((slot) => {
      const hour = Number(slot.split(':')[0]);
      if (hour < 12) morning.push(slot);
      else if (hour < 17) afternoon.push(slot);
      else evening.push(slot);
    });
    return { morning, afternoon, evening };
  }, [availableSlots.slots]);

  const freeStaffForSelectedSlot = useMemo(() => {
    if (!selectedSlot) return staffMembers;
    const start = timeToMinutes(selectedSlot);
    const duration = Math.max(5, Number(selectedService?.duration_minutes || 30));
    const end = start + duration;
    const busyIds = new Set(
      bookedAppointments
        .filter((a) => {
          const aStart = timeToMinutes(String(a.start_time).slice(0, 5));
          const aEnd = timeToMinutes(String(a.end_time).slice(0, 5));
          return aStart < end && aEnd > start;
        })
        .map((a) => a.staff_id)
        .filter(Boolean)
    );
    return staffMembers.filter((st) => !busyIds.has(st.id));
  }, [selectedSlot, selectedService, bookedAppointments, staffMembers]);

  useEffect(() => {
    if (selectedStaffId && !freeStaffForSelectedSlot.some((st) => st.id === selectedStaffId)) {
      setSelectedStaffId(null);
    }
  }, [freeStaffForSelectedSlot, selectedStaffId]);

  useEffect(() => {
    if (selectedSlot && !availableSlots.slots.includes(selectedSlot)) {
      setSelectedSlot(null);
    }
  }, [availableSlots.slots, selectedSlot]);

  const handleConfirmBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!barber) return;
    if (!selectedSlot) {
      toast.error(t.errSelectSlot);
      setStep(2);
      return;
    }
    if (!customerName.trim()) {
      toast.error(t.errName);
      return;
    }
    if (customerPhone.replace(/\D/g, '').length < 8) {
      toast.error(t.errPhone);
      return;
    }

    setIsSubmitting(true);
    localStorage.setItem('noubba_guest_name', customerName.trim());
    localStorage.setItem('noubba_guest_phone', customerPhone.trim());

    const { data, error } = await supabase.rpc('create_appointment_atomic', {
      p_barber_id: barber.id,
      p_staff_id: selectedStaffId,
      p_service_id: selectedService?.id || null,
      p_customer_id: null,
      p_customer_name: customerName.trim(),
      p_customer_phone: customerPhone.trim(),
      p_appointment_date: selectedDate,
      p_start_time: `${selectedSlot}:00`,
      p_duration_minutes: Number(selectedService?.duration_minutes || 30),
      p_price_snapshot: Number(selectedService?.price_dh || 0),
      p_notes: notes.trim() || null,
      p_status: 'pending',
    });

    setIsSubmitting(false);

    if (error) {
      if (error.message?.includes('SLOT_ALREADY_TAKEN') || error.code === '23505') {
        toast.error(t.errSlotTaken);
        setStep(2);
        fetchDayAppointments();
      } else if (error.message?.includes('CUSTOMER_BLOCKED_NOSHOW')) {
        toast.error(
          lang === 'fr'
            ? 'R?servation bloqu?e suite ? plusieurs absences. Contactez-nous sur WhatsApp.'
            : 'Online booking is restricted after missed appointments. Please message us on WhatsApp.'
        );
      } else if (error.message?.includes('TOO_MANY_ACTIVE_BOOKINGS')) {
        toast.error(
          lang === 'fr'
            ? 'Vous avez d?j? 2 rendez-vous actifs dans cet ?tablissement.'
            : 'You already have 2 active upcoming bookings at this business.'
        );
      } else {
        toast.error(t.errGeneric);
      }
      return;
    }

    setConfirmedBooking({
      ...data,
      serviceName: selectedService?.service_name || t.defaultServiceName,
      staffName: selectedStaffName,
      currency: barber.currency || 'DH',
    });
    fetchDayAppointments();
  };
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
    ];
    if (Number(confirmedBooking.price_snapshot) > 0) {
      lines.push(`• ${t.waPrice}: ${confirmedBooking.price_snapshot} ${confirmedBooking.currency}`);
    }
    lines.push(
      `• ${t.waClient}: ${confirmedBooking.customer_name} (${confirmedBooking.customer_phone})`
    );
    if (confirmedBooking.notes) lines.push(`• ${t.waNote}: ${confirmedBooking.notes}`);
    return `https://wa.me/${ownerWa}?text=${encodeURIComponent(lines.join('\n'))}`;
  };

  const buildGoogleCalendarUrl = () => {
    if (!confirmedBooking || !barber) return '#';
    const dateCompact = String(confirmedBooking.appointment_date).replace(/-/g, '');
    const startCompact = String(confirmedBooking.start_time).slice(0, 5).replace(':', '') + '00';
    const endCompact = String(confirmedBooking.end_time).slice(0, 5).replace(':', '') + '00';
    const title = encodeURIComponent(`${confirmedBooking.serviceName} — ${barber.shop_name}`);
    const details = encodeURIComponent(`${t.waCode}: #${confirmedBooking.booking_code}`);
    const location = encodeURIComponent(barber.location || barber.shop_name);
    return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${title}&dates=${dateCompact}T${startCompact}/${dateCompact}T${endCompact}&details=${details}&location=${location}`;
  };

  if (isLoading) {
    return (
      <div className="min-h-[100dvh] bg-slate-50 flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-slate-900/15 border-t-slate-950 rounded-full animate-spin" />
      </div>
    );
  }

  if (!barber) {
    return (
      <div className="min-h-[100dvh] bg-slate-50 flex items-center justify-center p-6 text-center">
        <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-200 max-w-sm w-full">
          <div className="w-16 h-16 bg-red-50 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <Calendar className="w-8 h-8 text-red-400" />
          </div>
          <h1 className="text-xl font-black text-slate-900 mb-2">{t.notFoundTitle}</h1>
          <p className="text-slate-500 font-medium text-sm">{t.notFoundDesc}</p>
        </div>
      </div>
    );
  }

  const currency = barber.currency || 'DH';

  // CONFIRMED TICKET SCREEN
  if (confirmedBooking) {
    return (
      <div className="min-h-[100dvh] bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 flex items-center justify-center p-4 font-sans">
        <div className="bg-white w-full max-w-md rounded-[2rem] shadow-2xl p-6 sm:p-8 text-center">
          <div className="w-16 h-16 bg-emerald-50 rounded-2xl flex items-center justify-center mx-auto mb-4 border border-emerald-100">
            <CheckCircle2 className="w-9 h-9 text-emerald-600" />
          </div>

          <h1 className="text-2xl font-black text-slate-950 tracking-tight">{t.confirmedTitle}</h1>
          <p className="text-slate-500 text-sm font-medium mt-1.5">{t.confirmedSubtitle}</p>

          <div className="mt-6 bg-slate-50 border border-slate-200 rounded-2xl p-4 text-left space-y-2.5 text-sm">
            <div className="flex items-center justify-between pb-2.5 border-b border-slate-200">
              <span className="text-slate-500 font-semibold text-xs uppercase tracking-wider">
                {t.bookingCodeLabel}
              </span>
              <span className="font-mono font-black text-slate-950 tracking-wider bg-amber-300/70 px-2.5 py-0.5 rounded-lg">
                #{confirmedBooking.booking_code}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">{t.waService}</span>
              <span className="font-bold text-slate-900">{confirmedBooking.serviceName}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">{t.waStaff}</span>
              <span className="font-bold text-slate-900">{confirmedBooking.staffName}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">{t.waDate}</span>
              <span className="font-bold text-slate-900">{confirmedBooking.appointment_date}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">{t.waTime}</span>
              <span className="font-bold text-slate-900">
                {String(confirmedBooking.start_time).slice(0, 5)} –{' '}
                {String(confirmedBooking.end_time).slice(0, 5)}
              </span>
            </div>
            {Number(confirmedBooking.price_snapshot) > 0 && (
              <div className="flex justify-between pt-2 border-t border-slate-200">
                <span className="text-slate-600 font-bold">{t.totalLabel}</span>
                <span className="font-black text-slate-950 text-base">
                  {confirmedBooking.price_snapshot} {confirmedBooking.currency}
                </span>
              </div>
            )}
          </div>

          <div className="mt-6 space-y-3">
            {barber.owner_phone && (
              <a
                href={buildWhatsAppUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-4 px-5 rounded-2xl bg-[#25D366] hover:bg-[#20bd5a] text-white font-black text-sm flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/25 transition-all active:scale-[0.98]"
              >
                <MessageCircle className="w-5 h-5" />
                {t.sendWhatsappBtn}
              </a>
            )}

            <a
              href={buildGoogleCalendarUrl()}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full py-3.5 px-5 rounded-2xl bg-slate-950 hover:bg-slate-800 text-white font-bold text-sm flex items-center justify-center gap-2 transition-all"
            >
              <CalendarPlus className="w-4 h-4 text-amber-400" />
              {t.addToCalendarBtn}
            </a>

            <button
              onClick={() => {
                setConfirmedBooking(null);
                setSelectedSlot(null);
                setNotes('');
                setStep(services.length > 0 ? 1 : 2);
              }}
              className="w-full py-2 text-slate-500 hover:text-slate-900 font-semibold text-xs flex items-center justify-center gap-1.5"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              {t.bookAnother}
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[100dvh] bg-slate-50 font-sans pb-28 lg:pb-14 overflow-x-hidden">
      {/* TOP BAR */}
      <header className="bg-slate-950 text-white border-b border-slate-800">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            {barber.profile_image_url ? (
              <img
                src={barber.profile_image_url}
                alt={barber.shop_name}
                className="w-11 h-11 rounded-2xl object-cover border border-slate-700 shrink-0"
              />
            ) : (
              <div className="w-11 h-11 rounded-2xl bg-amber-400 text-slate-950 flex items-center justify-center text-lg font-black shrink-0">
                {(barber.shop_name || 'N').charAt(0).toUpperCase()}
              </div>
            )}
            <div className="min-w-0">
              <h1 className="text-base sm:text-lg font-black tracking-tight truncate">
                {barber.shop_name}
              </h1>
              <div className="flex items-center gap-2 text-[11px] text-emerald-400 font-semibold">
                <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">{t.payOnArrival}</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {barber.location && (
              <a
                href={barber.location}
                target="_blank"
                rel="noopener noreferrer"
                className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-900 border border-slate-700 text-slate-200 hover:text-white text-xs font-bold"
              >
                <MapPin className="w-3.5 h-3.5 text-amber-400" />
                {t.seeOnMap}
              </a>
            )}
            <button
              onClick={toggleLanguage}
              className="px-3 py-1.5 rounded-full bg-slate-900 border border-slate-700 text-white text-xs font-bold flex items-center gap-1.5 hover:bg-slate-800"
            >
              <Globe className="w-3.5 h-3.5 text-amber-400" />
              <span className="uppercase font-mono">{lang === 'fr' ? 'EN 🇬🇧' : 'FR 🇫🇷'}</span>
            </button>
          </div>
        </div>

        {/* GUIDED 3-STEP PROGRESS BAR */}
        <div className="max-w-5xl mx-auto px-4 sm:px-6 pb-4">
          <div className="grid grid-cols-3 gap-2">
            {[
              { id: 1 as const, label: t.step1Tab },
              { id: 2 as const, label: t.step2Tab },
              { id: 3 as const, label: t.step3Tab },
            ].map((item) => {
              const isActive = step === item.id;
              const isDone = step > item.id;
              const canClick =
                item.id === 1 ||
                item.id === 2 ||
                (item.id === 3 && Boolean(selectedSlot));
              return (
                <button
                  key={item.id}
                  type="button"
                  disabled={!canClick}
                  onClick={() => canClick && setStep(item.id)}
                  className={`flex items-center justify-center gap-2 py-2 px-3 rounded-xl text-xs font-bold transition-all ${
                    isActive
                      ? 'bg-amber-400 text-slate-950 shadow-sm'
                      : isDone
                        ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                        : 'bg-slate-900 text-slate-400 border border-slate-800 disabled:opacity-50'
                  }`}
                >
                  <span className="w-4 h-4 rounded-full bg-black/15 flex items-center justify-center text-[10px] font-black">
                    {isDone ? <Check className="w-3 h-3" /> : item.id}
                  </span>
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </header>

      {/* MAIN 2-COLUMN WORKSPACE */}
      <main className="max-w-5xl mx-auto px-4 sm:px-6 pt-6 grid lg:grid-cols-[1fr_340px] gap-6 items-start">
        {/* LEFT COLUMN: ACTIVE STEP */}
        <div className="min-w-0 w-full bg-white rounded-3xl shadow-sm border border-slate-200/80 p-4 sm:p-7">
          {/* STEP 1: SERVICE & TEAM */}
          {step === 1 && (
            <div className="space-y-6">
              <div>
                <h2 className="text-lg font-black text-slate-950 flex items-center gap-2 mb-4">
                  <Sparkles className="w-5 h-5 text-amber-500" />
                  {t.chooseService}
                </h2>
                <div className="grid sm:grid-cols-2 gap-3">
                  {services.map((svc) => {
                    const active = selectedServiceId === svc.id;
                    return (
                      <button
                        type="button"
                        key={svc.id}
                        onClick={() => setSelectedServiceId(svc.id)}
                        className={`text-left p-4 rounded-2xl border-2 transition-all flex flex-col justify-between gap-3 ${
                          active
                            ? 'border-slate-950 bg-slate-950 text-white shadow-lg'
                            : 'border-slate-200 bg-slate-50/50 hover:border-slate-400 text-slate-900'
                        }`}
                      >
                        <div className="flex items-start gap-3">
                          {svc.image_url && (
                            <img
                              src={svc.image_url}
                              alt={svc.service_name}
                              className="w-12 h-12 rounded-xl object-cover shrink-0"
                            />
                          )}
                          <div className="min-w-0 flex-1">
                            <div className="font-bold text-sm leading-snug">{svc.service_name}</div>
                            <div
                              className={`text-xs mt-1 flex items-center gap-1 ${
                                active ? 'text-slate-300' : 'text-slate-500'
                              }`}
                            >
                              <Clock className="w-3.5 h-3.5" />
                              {svc.duration_minutes} {t.min}
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center justify-between pt-2 border-t border-current/10">
                          <span className="font-black text-base">
                            {svc.price_dh} {currency}
                          </span>
                          <span
                            className={`w-5 h-5 rounded-full flex items-center justify-center ${
                              active ? 'bg-amber-400 text-slate-950' : 'border border-slate-300'
                            }`}
                          >
                            {active && <Check className="w-3.5 h-3.5" />}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="hidden lg:flex justify-end pt-2">
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="px-7 py-3.5 rounded-2xl bg-slate-950 hover:bg-slate-800 text-white font-black text-sm flex items-center gap-2 shadow-md"
                >
                  {t.continueBtn}
                  <ArrowRight className="w-4 h-4 text-amber-400" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 2: DATE & GROUPED TIME SLOTS */}
          {step === 2 && (
            <div className="space-y-6">
              <div>
                <div className="flex items-center justify-between mb-3.5">
                  <h2 className="text-lg font-black text-slate-950 flex items-center gap-2">
                    <Calendar className="w-5 h-5 text-amber-500" />
                    {t.chooseDate}
                  </h2>
                  {services.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setStep(1)}
                      className="text-xs font-bold text-slate-500 hover:text-slate-900 flex items-center gap-1"
                    >
                      <ArrowLeft className="w-3.5 h-3.5" /> {t.backBtn}
                    </button>
                  )}
                </div>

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
                            ? 'bg-slate-950 text-white border-slate-950 shadow-md'
                            : day.isClosed
                              ? 'bg-slate-100 text-slate-400 border-slate-200'
                              : 'bg-white text-slate-800 border-slate-200 hover:border-slate-400'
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
              </div>

              <div className="pt-4 border-t border-slate-100">
                <h3 className="text-sm font-black text-slate-900 mb-3.5 flex items-center gap-2">
                  <Clock className="w-4 h-4 text-amber-500" />
                  {t.chooseTime}
                </h3>

                {isLoadingSlots ? (
                  <div className="py-10 flex justify-center">
                    <div className="w-6 h-6 border-2 border-slate-300 border-t-slate-900 rounded-full animate-spin" />
                  </div>
                ) : availableSlots.isClosed ? (
                  <p className="text-sm text-slate-500 text-center py-6 bg-slate-50 rounded-2xl">
                    {t.closedDay}
                  </p>
                ) : availableSlots.slots.length === 0 ? (
                  <p className="text-sm text-slate-500 text-center py-6 bg-slate-50 rounded-2xl">
                    {t.noSlots}
                  </p>
                ) : (
                  <div className="space-y-5">
                    {[
                      { label: t.morning, icon: Sun, slots: groupedSlots.morning },
                      { label: t.afternoon, icon: Sunset, slots: groupedSlots.afternoon },
                      { label: t.evening, icon: Moon, slots: groupedSlots.evening },
                    ]
                      .filter((g) => g.slots.length > 0)
                      .map((group) => {
                        const Icon = group.icon;
                        return (
                          <div key={group.label}>
                            <div className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                              <Icon className="w-3.5 h-3.5 text-amber-500" />
                              {group.label}
                            </div>
                            <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
                              {group.slots.map((slot) => {
                                const active = selectedSlot === slot;
                                return (
                                  <button
                                    type="button"
                                    key={slot}
                                    onClick={() => setSelectedSlot(slot)}
                                    className={`py-2.5 rounded-xl text-sm font-bold border transition-all ${
                                      active
                                        ? 'bg-amber-400 text-slate-950 border-amber-500 shadow-sm scale-[1.02]'
                                        : 'bg-slate-50 text-slate-800 border-slate-200 hover:border-slate-400 hover:bg-white'
                                    }`}
                                  >
                                    {slot}
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        );
                      })}
                  </div>
                )}
              </div>

              {selectedSlot && freeStaffForSelectedSlot.length > 0 && (
                <div className="pt-4 border-t border-slate-100">
                  <h3 className="text-sm font-black text-slate-900 mb-3 flex items-center gap-2">
                    <User className="w-4 h-4 text-amber-500" />
                    {lang === 'fr'
                      ? `Disponible \u00e0 ${selectedSlot} (optionnel)`
                      : `Available at ${selectedSlot} (optional)`}
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => setSelectedStaffId(null)}
                      className={`px-4 py-2.5 rounded-xl text-xs font-bold border transition-all ${
                        selectedStaffId === null
                          ? 'bg-slate-950 text-white border-slate-950 shadow-sm'
                          : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-slate-400'
                      }`}
                    >
                      {t.firstAvailable}
                    </button>
                    {freeStaffForSelectedSlot.map((st) => (
                      <button
                        type="button"
                        key={st.id}
                        onClick={() => setSelectedStaffId(st.id)}
                        className={`px-4 py-2.5 rounded-xl text-xs font-bold border transition-all ${
                          selectedStaffId === st.id
                            ? 'bg-slate-950 text-white border-slate-950 shadow-sm'
                            : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-slate-400'
                        }`}
                      >
                        {st.name}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="hidden lg:flex justify-end pt-2">
                <button
                  type="button"
                  disabled={!selectedSlot}
                  onClick={() => setStep(3)}
                  className="px-7 py-3.5 rounded-2xl bg-slate-950 hover:bg-slate-800 disabled:opacity-40 text-white font-black text-sm flex items-center gap-2 shadow-md"
                >
                  {t.continueBtn}
                  <ArrowRight className="w-4 h-4 text-amber-400" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 3: CUSTOMER DETAILS */}
          {step === 3 && (
            <form id="booking-confirm-form" onSubmit={handleConfirmBooking} className="space-y-4">
              <div className="flex items-center justify-between mb-2">
                <h2 className="text-lg font-black text-slate-950 flex items-center gap-2">
                  <Phone className="w-5 h-5 text-amber-500" />
                  {t.yourDetails}
                </h2>
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="text-xs font-bold text-slate-500 hover:text-slate-900 flex items-center gap-1"
                >
                  <ArrowLeft className="w-3.5 h-3.5" /> {t.backBtn}
                </button>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1.5">{t.fullName}</label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder={t.fullNamePlaceholder}
                    className="w-full pl-10 pr-4 py-3.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-slate-950 outline-none text-sm font-semibold text-slate-900"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1.5">{t.phone}</label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="tel"
                    required
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder={t.phonePlaceholder}
                    className="w-full pl-10 pr-4 py-3.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-slate-950 outline-none text-sm font-semibold text-slate-900"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1.5">{t.notes}</label>
                <div className="relative">
                  <StickyNote className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                  <textarea
                    rows={3}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder={t.notesPlaceholder}
                    className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-slate-950 outline-none text-sm font-medium text-slate-900 resize-none"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isSubmitting || !selectedSlot}
                className="w-full py-4 rounded-2xl bg-slate-950 hover:bg-slate-800 disabled:opacity-40 text-white font-black text-sm flex items-center justify-center gap-2 shadow-lg transition-all active:scale-[0.98] mt-2"
              >
                {isSubmitting ? t.booking : t.confirmBtn}
                {!isSubmitting && <ArrowRight className="w-4 h-4 text-amber-400" />}
              </button>
            </form>
          )}
        </div>

        {/* RIGHT COLUMN: STICKY LIVE SUMMARY CARD (DESKTOP) */}
        <aside className="min-w-0 w-full bg-white rounded-3xl shadow-sm border border-slate-200/80 p-5 lg:sticky lg:top-6 space-y-4">
          <div className="text-xs font-black uppercase tracking-wider text-slate-400">
            {t.summaryTitle}
          </div>

          <div className="space-y-3 text-sm">
            <div className="flex justify-between gap-2">
              <span className="text-slate-500">{t.waService}</span>
              <span className="font-bold text-slate-900 text-right">
                {selectedService?.service_name || t.defaultServiceName}
              </span>
            </div>
            {staffMembers.length > 0 && (
              <div className="flex justify-between gap-2">
                <span className="text-slate-500">{t.waStaff}</span>
                <span className="font-bold text-slate-900">{selectedStaffName}</span>
              </div>
            )}
            <div className="flex justify-between gap-2">
              <span className="text-slate-500">{t.waDate}</span>
              <span className="font-bold text-slate-900">{selectedDate}</span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-slate-500">{t.waTime}</span>
              <span className="font-bold text-amber-600">
                {selectedSlot || t.notSelected}
              </span>
            </div>
          </div>

          <div className="pt-3.5 border-t border-slate-100 flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase">{t.totalLabel}</span>
            <span className="text-xl font-black text-slate-950">
              {selectedService ? `${selectedService.price_dh} ${currency}` : '—'}
            </span>
          </div>

          {barber.queue_enabled && (
            <div className="pt-3 border-t border-slate-100">
              <Link
                href={`/q/${barber.id}`}
                className="w-full p-3.5 rounded-2xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 flex items-center justify-between gap-3 transition-all group active:scale-[0.98]"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="relative flex h-2.5 w-2.5 shrink-0">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                    <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500" />
                  </span>
                  <div className="text-left min-w-0">
                    <div className="text-[11px] font-bold text-emerald-700 leading-tight">
                      {lang === 'fr' ? 'D?j? sur place ?' : 'Already here right now?'}
                    </div>
                    <div className="text-xs font-black text-slate-950 truncate">
                      {lang === 'fr' ? "Rejoindre la file en direct" : 'Join Live Walk-In Queue'}
                    </div>
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-emerald-700 shrink-0 group-hover:translate-x-0.5 transition-transform" />
              </Link>
            </div>
          )}
        </aside>
      </main>

      {/* STICKY MOBILE BOTTOM ACTION BAR */}
      {step < 3 && (
        <div className="lg:hidden fixed bottom-0 left-0 right-0 bg-white/95 backdrop-blur-md border-t border-slate-200 px-4 py-3.5 z-40">
          <div className="max-w-lg mx-auto flex items-center justify-between gap-4">
            <div>
              <div className="text-[11px] font-bold text-slate-400 uppercase">{t.totalLabel}</div>
              <div className="text-base font-black text-slate-950">
                {selectedService ? `${selectedService.price_dh} ${currency}` : '—'}
              </div>
            </div>
            <button
              type="button"
              disabled={step === 2 && !selectedSlot}
              onClick={() => setStep(step === 1 ? 2 : 3)}
              className="px-6 py-3 rounded-2xl bg-slate-950 hover:bg-slate-800 disabled:opacity-40 text-white font-black text-sm flex items-center gap-2 shadow-md active:scale-95"
            >
              {t.continueBtn}
              <ArrowRight className="w-4 h-4 text-amber-400" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}