'use client';

import { useState, useEffect, useMemo, useCallback } from 'react';
import { supabase } from '@/lib/supabase';
import { toast } from 'react-hot-toast';
import {
  Calendar,
  Clock,
  Copy,
  Check,
  ExternalLink,
  MessageCircle,
  CheckCircle2,
  Circle,
  XCircle,
  Ban,
  Plus,
  Settings2,
  Sparkles,
  UserCheck,
  User,
  Phone,
  X,
  Loader2,
  Save,
  Share2,
  Tv,
  ChevronRight,
} from 'lucide-react';

type AppointmentsTabProps = {
  barberId: string;
  shopName: string;
  origin: string;
  lang: 'fr' | 'en';
  services: any[];
  staff: any[];
  queueEnabled?: boolean;
  onQueueEnabledChange?: (enabled: boolean) => void;
  onOpenSettings?: () => void;
  onCheckedInToQueue?: () => void;
};

const translations = {
  fr: {
    setupTitle: 'Configuration rapide (3 étapes)',
    setupStep1: 'Ajoutez au moins 1 prestation (prix & durée)',
    setupStep2: 'Renseignez votre numéro WhatsApp Pro',
    setupStep3: 'Copiez et partagez votre lien de réservation',
    bookingLinkTitle: 'Lien de réservation',
    copyLink: 'Copier',
    copied: 'Copié !',
    openPage: 'Ouvrir',
    shareWa: 'Partager',
    settingsBtn: 'Réglages',
    settingsTitle: 'Paramètres de réservation',
    slugLabel: 'Lien personnalisé (slug)',
    ownerPhoneLabel: 'Numéro WhatsApp Pro (reçoit les réservations)',
    currencyLabel: 'Devise',
    countryCodeLabel: 'Indicatif',
    intervalLabel: 'Créneaux',
    queueToggleLabel: "Mode File d'attente & Écran TV (optionnel)",
    queueToggleDesc: 'Active la file sur place et le mode TV pour les clients sans rendez-vous.',
    saveSettings: 'Enregistrer',
    saving: 'Enregistrement...',
    settingsSaved: 'Paramètres de réservation mis à jour !',
    slugTaken: 'Ce lien est déjà utilisé par un autre établissement.',
    kpiBookings: 'Rendez-vous',
    kpiRevenue: 'Revenu prévu',
    kpiPending: 'À confirmer',
    dayView: 'Par jour',
    upcomingView: 'Tous à venir',
    addBtn: 'Bloquer / Ajouter',
    today: 'Auj.',
    noBookingsDay: 'Aucun rendez-vous prévu pour cette date.',
    noBookingsUpcoming: 'Aucun rendez-vous à venir pour le moment.',
    shareHint:
      'Partagez votre lien sur Instagram, Google Maps ou WhatsApp pour recevoir vos premières réservations.',
    statusPending: 'En attente',
    statusConfirmed: 'Confirmé',
    statusCheckedIn: 'En file',
    statusCompleted: 'Terminé',
    statusBlocked: 'Bloqué',
    btnConfirm: 'Confirmer',
    btnRemind: 'WhatsApp',
    btnCheckIn: 'En file',
    btnCancel: 'Annuler',
    btnUnblock: 'Débloquer',
    confirmedToast: 'Rendez-vous confirmé !',
    cancelledToast: 'Créneau libéré.',
    checkedInToast: 'Client ajouté à la file en direct !',
    newBookingToast: 'Nouveau rendez-vous reçu !',
    modalTitle: 'Bloquer un créneau ou ajouter',
    modeBlock: 'Bloquer un créneau',
    modeManual: 'Rendez-vous manuel',
    blockReason: 'Motif (ex: Pause déjeuner)',
    clientName: 'Nom du client',
    clientPhone: 'Téléphone WhatsApp',
    serviceLabel: 'Prestation',
    staffLabel: 'Équipe (optionnel)',
    anyStaff: 'Toute l’équipe / Libre',
    dateLabel: 'Date',
    timeLabel: 'Heure de début',
    durationLabel: 'Durée (min)',
    submitBlock: 'Bloquer ce créneau',
    submitManual: 'Ajouter le rendez-vous',
    slotConflict: 'Ce créneau chevauche déjà un rendez-vous actif.',
    blockSuccess: 'Créneau bloqué avec succès.',
    manualSuccess: 'Rendez-vous ajouté !',
    min: 'min',
    shortDays: ['Dim', 'Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam'],
    waConfirmMsg: (shop: string, name: string, date: string, time: string, code: string) =>
      `Bonjour ${name}, votre rendez-vous chez *${shop}* est confirmé pour le *${date}* à *${time}* (Code #${code}). À très bientôt !`,
    waShareLinkMsg: (shop: string, url: string) =>
      `Réservez votre créneau chez *${shop}* en 10 secondes ici : ${url}`,
  },
  en: {
    setupTitle: 'Quick Setup (3 Steps)',
    setupStep1: 'Add at least 1 service (price & duration)',
    setupStep2: 'Set your Business WhatsApp Number',
    setupStep3: 'Copy & share your live booking link',
    bookingLinkTitle: 'Public Booking Link',
    copyLink: 'Copy',
    copied: 'Copied!',
    openPage: 'Preview',
    shareWa: 'Share',
    settingsBtn: 'Settings',
    settingsTitle: 'Booking Settings',
    slugLabel: 'Custom Link (slug)',
    ownerPhoneLabel: 'Business WhatsApp Number (receives bookings)',
    currencyLabel: 'Currency',
    countryCodeLabel: 'Code',
    intervalLabel: 'Slots',
    queueToggleLabel: 'Walk-In Queue & TV Screen Mode (optional)',
    queueToggleDesc: 'Enable live walk-in queue tab and waiting-room TV screen.',
    saveSettings: 'Save Settings',
    saving: 'Saving...',
    settingsSaved: 'Booking settings saved!',
    slugTaken: 'That link slug is already taken.',
    kpiBookings: 'Bookings',
    kpiRevenue: 'Expected Rev.',
    kpiPending: 'Pending',
    dayView: 'By Day',
    upcomingView: 'All Upcoming',
    addBtn: 'Block / Add',
    today: 'Today',
    noBookingsDay: 'No appointments scheduled for this date.',
    noBookingsUpcoming: 'No upcoming appointments yet.',
    shareHint:
      'Share your booking link on Instagram, Google Maps, or WhatsApp to start receiving bookings.',
    statusPending: 'Pending',
    statusConfirmed: 'Confirmed',
    statusCheckedIn: 'Checked In',
    statusCompleted: 'Completed',
    statusBlocked: 'Blocked',
    btnConfirm: 'Confirm',
    btnRemind: 'WhatsApp',
    btnCheckIn: 'Check In',
    btnCancel: 'Cancel',
    btnUnblock: 'Unblock',
    confirmedToast: 'Appointment confirmed!',
    cancelledToast: 'Time slot freed.',
    checkedInToast: 'Client moved to live queue!',
    newBookingToast: 'New appointment received!',
    modalTitle: 'Block Slot or Add Booking',
    modeBlock: 'Block Time',
    modeManual: 'Manual Booking',
    blockReason: 'Reason (e.g. Lunch break)',
    clientName: 'Client Name',
    clientPhone: 'WhatsApp Number',
    serviceLabel: 'Service',
    staffLabel: 'Team Member (optional)',
    anyStaff: 'Any / Business-wide',
    dateLabel: 'Date',
    timeLabel: 'Start Time',
    durationLabel: 'Duration (min)',
    submitBlock: 'Block This Slot',
    submitManual: 'Save Appointment',
    slotConflict: 'This time overlaps an existing active booking.',
    blockSuccess: 'Time slot blocked.',
    manualSuccess: 'Appointment added!',
    min: 'min',
    shortDays: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
    waConfirmMsg: (shop: string, name: string, date: string, time: string, code: string) =>
      `Hi ${name}, your appointment at *${shop}* is confirmed for *${date}* at *${time}* (Code #${code}). See you soon!`,
    waShareLinkMsg: (shop: string, url: string) =>
      `Book your appointment at *${shop}* in 10 seconds here: ${url}`,
  },
};

function toLocalDateString(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function formatWaNumber(raw: string, countryCode = '212'): string {
  const digits = (raw || '').replace(/\D/g, '');
  if (!digits) return '';
  if (digits.startsWith('00')) return digits.slice(2);
  if (digits.startsWith('0')) return `${countryCode}${digits.slice(1)}`;
  return digits;
}

export default function AppointmentsTab({
  barberId,
  shopName,
  origin,
  lang,
  services,
  staff,
  queueEnabled = false,
  onQueueEnabledChange,
  onOpenSettings,
  onCheckedInToQueue,
}: AppointmentsTabProps) {
  const t = translations[lang];

  const [appointments, setAppointments] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [viewMode, setViewMode] = useState<'day' | 'upcoming'>('day');
  const [selectedDate, setSelectedDate] = useState<string>(() => toLocalDateString(new Date()));

  const [slug, setSlug] = useState('');
  const [ownerPhone, setOwnerPhone] = useState('');
  const [currency, setCurrency] = useState('DH');
  const [countryCode, setCountryCode] = useState('212');
  const [slotInterval, setSlotInterval] = useState(30);
  const [localQueueEnabled, setLocalQueueEnabled] = useState(queueEnabled);
  const [showSettings, setShowSettings] = useState(false);
  const [isSavingSettings, setIsSavingSettings] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [hasSharedLink, setHasSharedLink] = useState(false);
  const [settingsLoaded, setSettingsLoaded] = useState(false);

  const [busyId, setBusyId] = useState<string | null>(null);
  const [rescheduleAppt, setRescheduleAppt] = useState<any | null>(null);
  const [rDate, setRDate] = useState('');
  const [rTime, setRTime] = useState('');
  const [isRescheduling, setIsRescheduling] = useState(false);

  const handleRescheduleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rescheduleAppt || !rDate || !rTime) return;
    setIsRescheduling(true);

    const [hh, mm] = rTime.split(':').map(Number);
    const startMin = (hh || 0) * 60 + (mm || 0);
    const dur = Math.max(5, Number(rescheduleAppt.duration_minutes || 30));
    const endMin = Math.min(23 * 60 + 59, startMin + dur);
    const endHH = String(Math.floor(endMin / 60)).padStart(2, '0');
    const endMM = String(endMin % 60).padStart(2, '0');

    const { error } = await supabase
      .from('appointments')
      .update({
        appointment_date: rDate,
        start_time: `${rTime}:00`,
        end_time: `${endHH}:${endMM}:00`,
      })
      .eq('id', rescheduleAppt.id);

    setIsRescheduling(false);
    if (error) {
      toast.error(error.code === '23505' ? t.slotConflict : error.message);
      return;
    }

    toast.success(lang === 'fr' ? 'Rendez-vous d\u00e9plac\u00e9 !' : 'Appointment rescheduled!');
    setRescheduleAppt(null);
    setSelectedDate(rDate);
    fetchAppointments();
  };

  const [showModal, setShowModal] = useState(false);
  const [modalMode, setModalMode] = useState<'block' | 'manual'>('block');
  const [mDate, setMDate] = useState<string>(() => toLocalDateString(new Date()));
  const [mTime, setMTime] = useState('12:00');
  const [mDuration, setMDuration] = useState('30');
  const [mName, setMName] = useState('');
  const [mPhone, setMPhone] = useState('');
  const [mServiceId, setMServiceId] = useState('');
  const [mStaffId, setMStaffId] = useState('');
  const [isSubmittingModal, setIsSubmittingModal] = useState(false);

  const todayStr = useMemo(() => toLocalDateString(new Date()), []);

  useEffect(() => {
    setLocalQueueEnabled(queueEnabled);
  }, [queueEnabled]);

  useEffect(() => {
    if (typeof window !== 'undefined' && barberId) {
      setHasSharedLink(localStorage.getItem(`noubba_shared_${barberId}`) === '1');
    }
  }, [barberId]);

  const fetchBookingSettings = useCallback(async () => {
    const { data } = await supabase
      .from('barbers')
      .select('slug, owner_phone, currency, country_code, slot_interval_minutes, queue_enabled')
      .eq('id', barberId)
      .maybeSingle();

    if (data) {
      setSlug(data.slug || barberId);
      setOwnerPhone(data.owner_phone || '');
      setCurrency(data.currency || 'DH');
      setCountryCode(data.country_code || '212');
      setSlotInterval(data.slot_interval_minutes || 30);
      const qVal = Boolean(data.queue_enabled);
      setLocalQueueEnabled(qVal);
      if (onQueueEnabledChange) onQueueEnabledChange(qVal);
    }
    setSettingsLoaded(true);
  }, [barberId, onQueueEnabledChange]);

  const fetchAppointments = useCallback(async () => {
    const { data, error } = await supabase
      .from('appointments')
      .select('*, services(service_name, duration_minutes, price_dh), staff(name)')
      .eq('barber_id', barberId)
      .gte('appointment_date', todayStr)
      .in('status', ['pending', 'confirmed', 'checked_in', 'completed', 'blocked'])
      .order('appointment_date', { ascending: true })
      .order('start_time', { ascending: true });

    if (!error && data) {
      setAppointments(data);
    }
    setIsLoading(false);
  }, [barberId, todayStr]);

  useEffect(() => {
    if (!barberId) return;
    fetchBookingSettings();
    fetchAppointments();

    const channel = supabase
      .channel(`appointments-owner-${barberId}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'appointments',
          filter: `barber_id=eq.${barberId}`,
        },
        (payload) => {
          fetchAppointments();
          if (payload.eventType === 'INSERT' && (payload.new as any)?.status === 'pending') {
            toast.success(t.newBookingToast, { icon: '📅' });
            try {
              const audio = new Audio('/ding.mp3');
              audio.play().catch(() => {});
            } catch {}
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [barberId, fetchBookingSettings, fetchAppointments, t.newBookingToast]);

  const bookingUrl = `${origin || 'https://noubba.com'}/book/${slug || barberId}`;

  const markLinkShared = () => {
    setHasSharedLink(true);
    if (typeof window !== 'undefined' && barberId) {
      localStorage.setItem(`noubba_shared_${barberId}`, '1');
    }
  };

  const handleCopyLink = () => {
    navigator.clipboard.writeText(bookingUrl);
    setCopiedLink(true);
    markLinkShared();
    toast.success(t.copied);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedSlug = slug
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9-]+/g, '-')
      .replace(/^-+|-+$/g, '');

    if (!cleanedSlug) return;
    setIsSavingSettings(true);

    const { error } = await supabase
      .from('barbers')
      .update({
        slug: cleanedSlug,
        owner_phone: ownerPhone.trim() || null,
        currency: currency.trim() || 'DH',
        country_code: countryCode.replace(/\D/g, '') || '212',
        slot_interval_minutes: Number(slotInterval) || 30,
        queue_enabled: localQueueEnabled,
      })
      .eq('id', barberId);

    setIsSavingSettings(false);
    if (error) {
      toast.error(error.code === '23505' ? t.slugTaken : error.message);
      return;
    }
    setSlug(cleanedSlug);
    if (onQueueEnabledChange) onQueueEnabledChange(localQueueEnabled);
    setShowSettings(false);
    toast.success(t.settingsSaved);
  };

  const updateStatus = async (id: string, nextStatus: string, successMsg: string) => {
    setBusyId(id);
    const { error } = await supabase
      .from('appointments')
      .update({ status: nextStatus })
      .eq('id', id);

    setBusyId(null);
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success(successMsg);
    fetchAppointments();
  };

  const handleCheckInToQueue = async (appt: any) => {
    setBusyId(appt.id);
    const { data: qData, error: qError } = await supabase
      .from('queue')
      .insert([
        {
          barber_id: barberId,
          staff_id: appt.staff_id || (staff[0]?.id ?? null),
          customer_name: appt.customer_name,
          whatsapp_number: appt.customer_phone || 'Sur place',
          status: 'waiting',
          is_confirmed: true,
          total_estimated_time: appt.duration_minutes || 30,
        },
      ])
      .select('id')
      .single();

    if (qError) {
      setBusyId(null);
      toast.error(qError.message);
      return;
    }

    if (qData?.id && appt.service_id) {
      await supabase
        .from('queue_services')
        .insert([{ queue_id: qData.id, service_id: appt.service_id }]);
    }

    await supabase.from('appointments').update({ status: 'checked_in' }).eq('id', appt.id);

    setBusyId(null);
    toast.success(t.checkedInToast);
    fetchAppointments();
    if (onCheckedInToQueue) onCheckedInToQueue();
  };

  const handleCreateManualOrBlock = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmittingModal(true);

    const chosenSvc = services.find((s) => s.id === mServiceId);
    const finalDuration =
      modalMode === 'manual' && chosenSvc
        ? Number(chosenSvc.duration_minutes || 30)
        : Math.max(10, Number(mDuration || 30));

    const { error } = await supabase.rpc('create_appointment_atomic', {
      p_barber_id: barberId,
      p_staff_id: mStaffId || null,
      p_service_id: modalMode === 'manual' && mServiceId ? mServiceId : null,
      p_customer_id: null,
      p_customer_name:
        modalMode === 'block'
          ? mName.trim() || (lang === 'fr' ? 'Créneau bloqué' : 'Blocked Slot')
          : mName.trim() || 'Walk-in',
      p_customer_phone: modalMode === 'block' ? 'BLOCKED' : mPhone.trim() || 'Sur place',
      p_appointment_date: mDate,
      p_start_time: `${mTime}:00`,
      p_duration_minutes: finalDuration,
      p_price_snapshot: modalMode === 'manual' && chosenSvc ? Number(chosenSvc.price_dh || 0) : 0,
      p_notes: null,
      p_status: modalMode === 'block' ? 'blocked' : 'confirmed',
    });

    setIsSubmittingModal(false);
    if (error) {
      if (error.message?.includes('SLOT_ALREADY_TAKEN') || error.code === '23505') {
        toast.error(t.slotConflict);
      } else {
        toast.error(error.message);
      }
      return;
    }

    toast.success(modalMode === 'block' ? t.blockSuccess : t.manualSuccess);
    setShowModal(false);
    setMName('');
    setMPhone('');
    setSelectedDate(mDate);
    fetchAppointments();
  };
  const upcomingDays = useMemo(() => {
    const countsByDate: Record<string, number> = {};
    appointments.forEach((a) => {
      countsByDate[a.appointment_date] = (countsByDate[a.appointment_date] || 0) + 1;
    });

    const list = [];
    const base = new Date();
    for (let i = 0; i < 14; i++) {
      const d = new Date(base);
      d.setDate(base.getDate() + i);
      const dateStr = toLocalDateString(d);
      list.push({
        dateStr,
        dayOfWeek: d.getDay(),
        dayNum: d.getDate(),
        isToday: i === 0,
        count: countsByDate[dateStr] || 0,
      });
    }
    return list;
  }, [appointments]);

  const visibleAppointments = useMemo(() => {
    if (viewMode === 'upcoming') return appointments;
    return appointments.filter((a) => a.appointment_date === selectedDate);
  }, [appointments, viewMode, selectedDate]);

  const stats = useMemo(() => {
    const active = visibleAppointments.filter((a) => a.status !== 'blocked');
    const revenue = active.reduce((sum, a) => sum + Number(a.price_snapshot || 0), 0);
    const pending = active.filter((a) => a.status === 'pending').length;
    return { total: active.length, revenue, pending };
  }, [visibleAppointments]);

  const step1Done = services.length > 0;
  const step2Done = Boolean(ownerPhone.trim());
  const step3Done = hasSharedLink;
  const showQuickSetup = settingsLoaded && !(step1Done && step2Done && step3Done);

  const statusBadge = (status: string) => {
    switch (status) {
      case 'pending':
        return (
          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-100 text-amber-800 border border-amber-200">
            {t.statusPending}
          </span>
        );
      case 'confirmed':
        return (
          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
            {t.statusConfirmed}
          </span>
        );
      case 'checked_in':
        return (
          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-blue-100 text-blue-800 border border-blue-200">
            {t.statusCheckedIn}
          </span>
        );
      case 'blocked':
        return (
          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-slate-200 text-slate-700 border border-slate-300">
            {t.statusBlocked}
          </span>
        );
      default:
        return (
          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-slate-100 text-slate-600">
            {t.statusCompleted}
          </span>
        );
    }
  };

  return (
    <div className="space-y-5 pb-24">
      {/* 3-STEP QUICK SETUP CHECKLIST (AUTO-HIDES WHEN ALL 3 ARE COMPLETE) */}
      {showQuickSetup && (
        <div className="bg-amber-50/90 border border-amber-200 rounded-3xl p-4 shadow-xs">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-black uppercase tracking-wider text-amber-900 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-amber-600" />
              {t.setupTitle}
            </span>
            <span className="text-[11px] font-black text-amber-800 bg-amber-200/70 px-2 py-0.5 rounded-full">
              {[step1Done, step2Done, step3Done].filter(Boolean).length}/3
            </span>
          </div>

          <div className="space-y-2">
            <button
              type="button"
              onClick={() => onOpenSettings && onOpenSettings()}
              className="w-full flex items-center justify-between gap-2 bg-white/80 hover:bg-white px-3.5 py-2.5 rounded-2xl border border-amber-200/70 text-left transition-colors"
            >
              <div className="flex items-center gap-2.5">
                {step1Done ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                ) : (
                  <Circle className="w-4 h-4 text-amber-500 shrink-0" />
                )}
                <span
                  className={`text-xs font-bold ${
                    step1Done ? 'line-through text-slate-400' : 'text-slate-900'
                  }`}
                >
                  {t.setupStep1}
                </span>
              </div>
              {!step1Done && <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />}
            </button>

            <button
              type="button"
              onClick={() => setShowSettings(true)}
              className="w-full flex items-center justify-between gap-2 bg-white/80 hover:bg-white px-3.5 py-2.5 rounded-2xl border border-amber-200/70 text-left transition-colors"
            >
              <div className="flex items-center gap-2.5">
                {step2Done ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                ) : (
                  <Circle className="w-4 h-4 text-amber-500 shrink-0" />
                )}
                <span
                  className={`text-xs font-bold ${
                    step2Done ? 'line-through text-slate-400' : 'text-slate-900'
                  }`}
                >
                  {t.setupStep2}
                </span>
              </div>
              {!step2Done && <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />}
            </button>

            <button
              type="button"
              onClick={handleCopyLink}
              className="w-full flex items-center justify-between gap-2 bg-white/80 hover:bg-white px-3.5 py-2.5 rounded-2xl border border-amber-200/70 text-left transition-colors"
            >
              <div className="flex items-center gap-2.5">
                {step3Done ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                ) : (
                  <Circle className="w-4 h-4 text-amber-500 shrink-0" />
                )}
                <span
                  className={`text-xs font-bold ${
                    step3Done ? 'line-through text-slate-400' : 'text-slate-900'
                  }`}
                >
                  {t.setupStep3}
                </span>
              </div>
              {!step3Done && <Copy className="w-3.5 h-3.5 text-slate-400 shrink-0" />}
            </button>
          </div>
        </div>
      )}

      {/* PREMIUM BOOKING LINK HERO CARD */}
      <div className="bg-slate-950 text-white rounded-3xl p-5 shadow-lg relative overflow-hidden">
        <div className="absolute -right-8 -top-8 w-36 h-36 bg-amber-400/15 rounded-full blur-2xl pointer-events-none" />

        <div className="flex items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-amber-400" />
            <span className="text-xs font-black uppercase tracking-wider text-slate-300">
              {t.bookingLinkTitle}
            </span>
          </div>
          <button
            onClick={() => setShowSettings((v) => !v)}
            className="px-2.5 py-1 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-slate-200 flex items-center gap-1.5 transition-colors"
          >
            <Settings2 className="w-3.5 h-3.5 text-amber-400" />
            {t.settingsBtn}
          </button>
        </div>

        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl px-3.5 py-2.5 text-xs font-mono text-amber-300 truncate mb-3.5">
          {bookingUrl}
        </div>

        <div className="grid grid-cols-3 gap-2">
          <button
            onClick={handleCopyLink}
            className="py-2.5 px-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs flex items-center justify-center gap-1.5 transition-all active:scale-95"
          >
            {copiedLink ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            {copiedLink ? t.copied : t.copyLink}
          </button>

          <a
            href={`/book/${slug || barberId}?lang=${lang}`}
            target="_blank"
            rel="noopener noreferrer"
            className="py-2.5 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition-all"
          >
            <ExternalLink className="w-3.5 h-3.5 text-amber-400" />
            {t.openPage}
          </a>

          <a
            href={`https://wa.me/?text=${encodeURIComponent(t.waShareLinkMsg(shopName, bookingUrl))}`}
            onClick={markLinkShared}
            target="_blank"
            rel="noopener noreferrer"
            className="py-2.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition-all"
          >
            <Share2 className="w-3.5 h-3.5" />
            {t.shareWa}
          </a>
        </div>

        {/* COLLAPSIBLE BOOKING SETTINGS DRAWER */}
        {showSettings && (
          <form
            onSubmit={handleSaveSettings}
            className="mt-4 pt-4 border-t border-slate-800 space-y-3"
          >
            <div className="text-xs font-black text-amber-400 uppercase tracking-wider">
              {t.settingsTitle}
            </div>

            <div>
              <label className="block text-[11px] text-slate-400 font-bold mb-1">
                {t.slugLabel}
              </label>
              <input
                type="text"
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs font-mono focus:border-amber-400 outline-none"
              />
            </div>

            <div>
              <label className="block text-[11px] text-slate-400 font-bold mb-1">
                {t.ownerPhoneLabel}
              </label>
              <input
                type="tel"
                value={ownerPhone}
                onChange={(e) => setOwnerPhone(e.target.value)}
                placeholder="06 00 00 00 00"
                className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs font-mono focus:border-amber-400 outline-none"
              />
            </div>

            <div className="grid grid-cols-3 gap-2">
              <div>
                <label className="block text-[11px] text-slate-400 font-bold mb-1">
                  {t.currencyLabel}
                </label>
                <input
                  type="text"
                  value={currency}
                  onChange={(e) => setCurrency(e.target.value)}
                  placeholder="DH / USD / EUR"
                  className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs font-bold focus:border-amber-400 outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] text-slate-400 font-bold mb-1">
                  {t.countryCodeLabel}
                </label>
                <input
                  type="text"
                  value={countryCode}
                  onChange={(e) => setCountryCode(e.target.value)}
                  placeholder="212"
                  className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs font-bold focus:border-amber-400 outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] text-slate-400 font-bold mb-1">
                  {t.intervalLabel}
                </label>
                <select
                  value={slotInterval}
                  onChange={(e) => setSlotInterval(Number(e.target.value))}
                  className="w-full px-2.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs font-bold focus:border-amber-400 outline-none"
                >
                  <option value={15}>15 {t.min}</option>
                  <option value={30}>30 {t.min}</option>
                  <option value={45}>45 {t.min}</option>
                  <option value={60}>60 {t.min}</option>
                </select>
              </div>
            </div>

            {/* OPTIONAL WALK-IN QUEUE & TV SCREEN TOGGLE */}
            <label className="flex items-start justify-between gap-3 p-3 rounded-2xl bg-slate-900 border border-slate-800 cursor-pointer">
              <div className="flex items-start gap-2.5">
                <Tv className="w-4 h-4 text-amber-400 mt-0.5 shrink-0" />
                <div>
                  <div className="text-xs font-bold text-white">{t.queueToggleLabel}</div>
                  <div className="text-[11px] text-slate-400 mt-0.5">{t.queueToggleDesc}</div>
                </div>
              </div>
              <input
                type="checkbox"
                checked={localQueueEnabled}
                onChange={(e) => setLocalQueueEnabled(e.target.checked)}
                className="w-4 h-4 accent-amber-400 mt-1 shrink-0"
              />
            </label>

            <button
              type="submit"
              disabled={isSavingSettings}
              className="w-full py-2.5 rounded-xl bg-white text-slate-950 font-black text-xs flex items-center justify-center gap-1.5 hover:bg-slate-100 transition-colors"
            >
              {isSavingSettings ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Save className="w-3.5 h-3.5" />
              )}
              {isSavingSettings ? t.saving : t.saveSettings}
            </button>
          </form>
        )}
      </div>

      {/* KPI SUMMARY STRIP */}
      <div className="grid grid-cols-3 gap-2.5">
        <div className="bg-white rounded-2xl border border-slate-200/80 p-3.5 shadow-xs">
          <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
            {t.kpiBookings}
          </div>
          <div className="text-xl font-black text-slate-900 mt-0.5">{stats.total}</div>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200/80 p-3.5 shadow-xs">
          <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
            {t.kpiRevenue}
          </div>
          <div className="text-xl font-black text-emerald-600 mt-0.5 truncate">
            {stats.revenue} <span className="text-xs font-bold">{currency}</span>
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200/80 p-3.5 shadow-xs">
          <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
            {t.kpiPending}
          </div>
          <div className="text-xl font-black text-amber-500 mt-0.5">{stats.pending}</div>
        </div>
      </div>

      {/* CONTROLS BAR + 14-DAY STRIP */}
      <div className="bg-white rounded-3xl border border-slate-200/80 p-4 shadow-xs space-y-3.5">
        <div className="flex items-center justify-between gap-2">
          <div className="inline-flex bg-slate-100 p-1 rounded-xl">
            <button
              onClick={() => setViewMode('day')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                viewMode === 'day'
                  ? 'bg-white text-slate-950 shadow-xs'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              {t.dayView}
            </button>
            <button
              onClick={() => setViewMode('upcoming')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                viewMode === 'upcoming'
                  ? 'bg-white text-slate-950 shadow-xs'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              {t.upcomingView}
            </button>
          </div>

          <button
            onClick={() => {
              setMDate(selectedDate);
              setMServiceId(services[0]?.id || '');
              setShowModal(true);
            }}
            className="px-3.5 py-2 rounded-xl bg-slate-950 hover:bg-slate-800 text-white text-xs font-black flex items-center gap-1.5 shadow-sm active:scale-95 transition-all"
          >
            <Plus className="w-3.5 h-3.5 text-amber-400" />
            {t.addBtn}
          </button>
        </div>

        {viewMode === 'day' && (
          <div className="flex gap-2 overflow-x-auto pb-1 -mx-1 px-1">
            {upcomingDays.map((day) => {
              const active = selectedDate === day.dateStr;
              return (
                <button
                  key={day.dateStr}
                  onClick={() => setSelectedDate(day.dateStr)}
                  className={`shrink-0 w-15 py-2 rounded-2xl border text-center transition-all relative ${
                    active
                      ? 'bg-slate-950 text-white border-slate-950 shadow-md'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-slate-400'
                  }`}
                >
                  <div className="text-[10px] font-bold uppercase opacity-75">
                    {day.isToday ? t.today : t.shortDays[day.dayOfWeek]}
                  </div>
                  <div className="text-base font-black leading-tight mt-0.5">{day.dayNum}</div>
                  <div className="h-2 flex items-center justify-center mt-0.5">
                    {day.count > 0 && (
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${
                          active ? 'bg-amber-400' : 'bg-emerald-500'
                        }`}
                      />
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* TIMELINE APPOINTMENT CARDS */}
      {isLoading ? (
        <div className="py-12 flex justify-center">
          <Loader2 className="w-7 h-7 animate-spin text-slate-400" />
        </div>
      ) : visibleAppointments.length === 0 ? (
        <div className="bg-white rounded-3xl border border-dashed border-slate-300 p-8 text-center">
          <div className="w-12 h-12 rounded-2xl bg-slate-100 flex items-center justify-center mx-auto mb-3">
            <Calendar className="w-6 h-6 text-slate-400" />
          </div>
          <p className="font-bold text-slate-800 text-sm">
            {viewMode === 'day' ? t.noBookingsDay : t.noBookingsUpcoming}
          </p>
          <p className="text-xs text-slate-500 mt-1 max-w-xs mx-auto">{t.shareHint}</p>
        </div>
      ) : (
        <div className="space-y-3">
          {visibleAppointments.map((appt) => {
            const isBlocked = appt.status === 'blocked';
            const startHHMM = String(appt.start_time).slice(0, 5);
            const endHHMM = String(appt.end_time).slice(0, 5);
            const waPhone = formatWaNumber(appt.customer_phone, countryCode);
            const waHref = waPhone
              ? `https://wa.me/${waPhone}?text=${encodeURIComponent(
                  t.waConfirmMsg(
                    shopName,
                    appt.customer_name,
                    appt.appointment_date,
                    startHHMM,
                    appt.booking_code
                  )
                )}`
              : null;

            return (
              <div
                key={appt.id}
                className={`rounded-3xl border p-4 shadow-xs transition-all ${
                  isBlocked ? 'bg-slate-100/90 border-slate-200' : 'bg-white border-slate-200/80'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3 min-w-0">
                    <div
                      className={`px-3 py-2 rounded-2xl text-center shrink-0 ${
                        isBlocked ? 'bg-slate-200 text-slate-700' : 'bg-slate-950 text-white'
                      }`}
                    >
                      <div className="text-sm font-black leading-none">{startHHMM}</div>
                      <div className="text-[10px] font-semibold opacity-70 mt-1">{endHHMM}</div>
                    </div>

                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-black text-slate-950 text-sm truncate">
                          {appt.customer_name}
                        </span>
                        {!isBlocked && (
                          <span className="text-[10px] font-mono font-bold text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded-md">
                            #{appt.booking_code}
                          </span>
                        )}
                      </div>

                      {viewMode === 'upcoming' && (
                        <div className="text-[11px] font-bold text-amber-600 mt-0.5">
                          {appt.appointment_date}
                        </div>
                      )}

                      {isBlocked && (


                        <div className="text-xs text-slate-500 font-semibold mt-0.5">


                          {appt.staff?.name || (lang === 'fr' ? 'Tout l\u2019\u00e9tablissement' : 'All Staff / Shop-wide')}


                        </div>


                      )}


                      {!isBlocked && (


                        <div className="text-xs text-slate-600 font-medium mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5">
                          <span>{appt.services?.service_name || '—'}</span>
                          <span>•</span>
                          <span className="font-bold text-slate-900">
                            {appt.price_snapshot} {currency}
                          </span>
                          {appt.staff?.name && (
                            <>
                              <span>•</span>
                              <span className="text-slate-500">{appt.staff.name}</span>
                            </>
                          )}
                        </div>
                      )}

                      {appt.notes && (
                        <p className="text-xs text-slate-500 italic mt-1 line-clamp-2">
                          “{appt.notes}”
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="shrink-0">{statusBadge(appt.status)}</div>
                </div>

                <div className="mt-3.5 pt-3 border-t border-slate-100 flex flex-wrap items-center gap-2">
                  {isBlocked ? (
                    <button
                      disabled={busyId === appt.id}
                      onClick={() => updateStatus(appt.id, 'cancelled', t.cancelledToast)}
                      className="px-3 py-1.5 rounded-xl bg-white border border-slate-300 text-slate-700 hover:text-red-600 hover:border-red-200 text-xs font-bold flex items-center gap-1.5 transition-colors"
                    >
                      <XCircle className="w-3.5 h-3.5" />
                      {t.btnUnblock}
                    </button>
                  ) : (
                    <>
                      {appt.status === 'pending' && (
                        <button
                          disabled={busyId === appt.id}
                          onClick={() => updateStatus(appt.id, 'confirmed', t.confirmedToast)}
                          className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-1.5 transition-colors"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          {t.btnConfirm}
                        </button>
                      )}

                      {waHref && (
                        <a
                          href={waHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-3 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 text-xs font-bold flex items-center gap-1.5 transition-colors"
                        >
                          <MessageCircle className="w-3.5 h-3.5" />
                          {t.btnRemind}
                        </a>
                      )}

                      {localQueueEnabled &&
                        (appt.status === 'pending' || appt.status === 'confirmed') && (
                          <button
                            disabled={busyId === appt.id}
                            onClick={() => handleCheckInToQueue(appt)}
                            className="px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold flex items-center gap-1.5 transition-colors"
                          >
                            <UserCheck className="w-3.5 h-3.5 text-amber-400" />
                            {t.btnCheckIn}
                          </button>
                        )}

                      <button
                        disabled={busyId === appt.id}
                        onClick={() => updateStatus(appt.id, 'cancelled', t.cancelledToast)}
                        className="ml-auto px-2.5 py-1.5 rounded-xl text-slate-400 hover:text-red-600 hover:bg-red-50 text-xs font-bold flex items-center gap-1 transition-colors"
                      >
                        <XCircle className="w-3.5 h-3.5" />
                        {t.btnCancel}
                      </button>
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* QUICK BLOCK / MANUAL BOOKING BOTTOM SHEET MODAL */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="bg-white w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl p-6 shadow-2xl max-h-[90dvh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-black text-slate-950">{t.modalTitle}</h3>
              <button
                onClick={() => setShowModal(false)}
                className="p-1.5 rounded-xl bg-slate-100 text-slate-500 hover:text-slate-900"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2 p-1 bg-slate-100 rounded-2xl mb-4">
              <button
                type="button"
                onClick={() => setModalMode('block')}
                className={`py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all ${
                  modalMode === 'block' ? 'bg-white text-slate-950 shadow-xs' : 'text-slate-500'
                }`}
              >
                <Ban className="w-3.5 h-3.5" />
                {t.modeBlock}
              </button>
              <button
                type="button"
                onClick={() => setModalMode('manual')}
                className={`py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all ${
                  modalMode === 'manual' ? 'bg-white text-slate-950 shadow-xs' : 'text-slate-500'
                }`}
              >
                <Calendar className="w-3.5 h-3.5" />
                {t.modeManual}
              </button>
            </div>

            <form onSubmit={handleCreateManualOrBlock} className="space-y-3.5">
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">
                  {modalMode === 'block' ? t.blockReason : t.clientName}
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required={modalMode === 'manual'}
                    value={mName}
                    onChange={(e) => setMName(e.target.value)}
                    placeholder={modalMode === 'block' ? 'Lunch break' : 'Ex: Karim'}
                    className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-200 text-sm font-medium outline-none focus:border-slate-900"
                  />
                </div>
              </div>

              {modalMode === 'manual' && (
                <>
                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1">
                      {t.clientPhone}
                    </label>
                    <div className="relative">
                      <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="tel"
                        value={mPhone}
                        onChange={(e) => setMPhone(e.target.value)}
                        placeholder="06 00 00 00 00"
                        className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-200 text-sm font-medium outline-none focus:border-slate-900"
                      />
                    </div>
                  </div>

                  {services.length > 0 && (
                    <div>
                      <label className="block text-xs font-bold text-slate-600 mb-1">
                        {t.serviceLabel}
                      </label>
                      <select
                        value={mServiceId}
                        onChange={(e) => setMServiceId(e.target.value)}
                        className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm font-medium outline-none focus:border-slate-900 bg-white"
                      >
                        {services.map((s) => (
                          <option key={s.id} value={s.id}>
                            {s.service_name} ({s.duration_minutes} {t.min} — {s.price_dh} {currency})
                          </option>
                        ))}
                      </select>
                    </div>
                  )}
                </>
              )}

              {staff.length > 0 && (
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">
                    {t.staffLabel}
                  </label>
                  <select
                    value={mStaffId}
                    onChange={(e) => setMStaffId(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm font-medium outline-none focus:border-slate-900 bg-white"
                  >
                    <option value="">{t.anyStaff}</option>
                    {staff.map((st) => (
                      <option key={st.id} value={st.id}>
                        {st.name}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">
                    {t.dateLabel}
                  </label>
                  <input
                    type="date"
                    required
                    value={mDate}
                    onChange={(e) => setMDate(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm font-medium outline-none focus:border-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">
                    {t.timeLabel}
                  </label>
                  <div className="relative">
                    <Clock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="time"
                      required
                      value={mTime}
                      onChange={(e) => setMTime(e.target.value)}
                      className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-200 text-sm font-medium outline-none focus:border-slate-900"
                    />
                  </div>
                </div>
              </div>

              {modalMode === 'block' && (
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">
                    {t.durationLabel}
                  </label>
                  <select
                    value={mDuration}
                    onChange={(e) => setMDuration(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm font-medium outline-none focus:border-slate-900 bg-white"
                  >
                    <option value="30">30 {t.min}</option>
                    <option value="60">60 {t.min}</option>
                    <option value="90">90 {t.min}</option>
                    <option value="120">120 {t.min}</option>
                    <option value="240">4h (240 {t.min})</option>
                  </select>
                </div>
              )}

              <button
                type="submit"
                disabled={isSubmittingModal}
                className="w-full py-3.5 rounded-2xl bg-slate-950 hover:bg-slate-800 text-white font-black text-sm flex items-center justify-center gap-2 transition-all active:scale-[0.98]"
              >
                {isSubmittingModal && <Loader2 className="w-4 h-4 animate-spin" />}
                {modalMode === 'block' ? t.submitBlock : t.submitManual}
              </button>
            </form>
          </div>
        </div>
      )}
      {/* RESCHEDULE MODAL */}
      {rescheduleAppt && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="bg-white w-full sm:max-w-sm rounded-t-3xl sm:rounded-3xl p-6 shadow-2xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-black text-slate-950">
                {lang === 'fr' ? 'Reporter le rendez-vous' : 'Reschedule Appointment'}
              </h3>
              <button
                onClick={() => setRescheduleAppt(null)}
                className="p-1.5 rounded-xl bg-slate-100 text-slate-500 hover:text-slate-900"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="mb-4 p-3 rounded-2xl bg-slate-50 border border-slate-200 text-xs">
              <div className="font-black text-slate-900">{rescheduleAppt.customer_name}</div>
              <div className="text-slate-500 mt-0.5">
                {rescheduleAppt.services?.service_name || 'Standard'} ({rescheduleAppt.duration_minutes} {t.min})
              </div>
            </div>

            <form onSubmit={handleRescheduleSubmit} className="space-y-3.5">
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">{t.dateLabel}</label>
                <input
                  type="date"
                  required
                  value={rDate}
                  onChange={(e) => setRDate(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm font-medium outline-none focus:border-slate-900"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">{t.timeLabel}</label>
                <input
                  type="time"
                  required
                  value={rTime}
                  onChange={(e) => setRTime(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm font-medium outline-none focus:border-slate-900"
                />
              </div>
              <button
                type="submit"
                disabled={isRescheduling}
                className="w-full py-3.5 rounded-2xl bg-slate-950 hover:bg-slate-800 text-white font-black text-sm flex items-center justify-center gap-2"
              >
                {isRescheduling && <Loader2 className="w-4 h-4 animate-spin" />}
                {lang === 'fr' ? 'Enregistrer le nouvel horaire' : 'Save New Time'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}