'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import {
  Calendar,
  QrCode,
  ArrowRight,
  Timer,
  CheckCircle2,
  Smartphone,
  User,
  Store,
  MessageCircle,
  LayoutDashboard,
  HelpCircle,
  Globe,
  Sparkles,
  Zap,
  ShieldCheck,
} from 'lucide-react';
import { toast } from 'react-hot-toast';

const WHATSAPP_NUMBER = '212708794005';

const translations = {
  fr: {
    clientSpace: 'Suivre ma place',
    businessSpace: 'Espace Pro',
    login: 'Connexion',
    heroBadge: 'Réservation WhatsApp + File d’attente en direct',
    heroTitlePrefix: 'Votre système de réservation',
    heroTitleAccent: 'en 2 minutes.',
    heroSubtitle:
      'Partagez un seul lien sur Instagram, Google Maps ou WhatsApp. Vos clients réservent un créneau ou prennent un ticket sans télécharger d’application.',
    createShopBtn: 'Créer mon espace gratuit',
    dfyBtn: 'Configuration clé en main (24h)',
    installAppBtn: "Installer l'App Client",
    socialProof: 'Conçu pour tous les commerces et services locaux',
    niches: ['Salons & Barbiers', 'Cliniques & Dentistes', 'Esthétique & Spas', 'Auto & Detailing'],
    howItWorksTitle: 'Comment ça marche ?',
    howItWorksSubtitle:
      'Une expérience premium qui élimine les rendez-vous manqués et supprime les allers-retours par messages.',
    step1Title: '1. Réservation en 10 secondes',
    step1Desc:
      'Le client choisit sa prestation, sa date et un créneau disponible sur votre page /book/votre-nom et confirme sur WhatsApp.',
    step2Title: '2. Zéro double réservation',
    step2Desc:
      'Les créneaux se bloquent automatiquement en temps réel selon vos horaires et votre équipe. Annulez ou bloquez une pause en un clic.',
    step3Title: '3. File en direct & Écran TV',
    step3Desc:
      'Accueillez aussi vos clients sans rendez-vous grâce au QR code vitrine, aux alertes WhatsApp et au mode Écran TV.',
    dashboardTitle: 'Rendez-vous et file d’attente, au même endroit.',
    bullet1: 'Confirmez et envoyez des rappels WhatsApp pré-remplis en un clic (0 DH de frais API).',
    bullet2: 'Passez un client avec rendez-vous dans la file en direct dès son arrivée.',
    bullet3: 'Personnalisez votre lien, devise (DH / EUR / USD) et horaires d’ouverture.',
    mockupTitle: 'Tableau de bord',
    mockupOpen: 'Ouvert',
    mockupConfirmed: 'Confirmé • 14:30',
    mockupPending: 'En attente • 15:00',
    mockupRemind: 'Rappel WhatsApp',
    faqTitle: 'Questions Fréquentes',
    q1: 'Le client doit-il télécharger une application ?',
    a1: 'Non ! Il ouvre simplement votre lien de réservation ou scanne votre QR code depuis Chrome ou Safari.',
    q2: 'Y a-t-il des frais cachés pour WhatsApp ?',
    a2: 'Aucun frais par message. Noubba utilise des liens WhatsApp natifs pré-remplis pour confirmer et rappeler vos clients gratuitement.',
    q3: 'Puis-je gérer les clients sans rendez-vous ?',
    a3: 'Oui ! Vous disposez à la fois d’un agenda de réservation en ligne et d’une file d’attente numérique pour les clients sur place.',
    q4: 'Pouvez-vous tout configurer pour mon entreprise ?',
    a4: 'Oui, nous proposons une installation clé en main en 24h : page personnalisée, services, horaires, bouton Google Maps et affiche QR prête à imprimer.',
    ctaTitle: 'Prêt à automatiser vos réservations ?',
    ctaSubtitle:
      'Créez votre page gratuitement aujourd’hui, ou laissez-nous installer tout votre système en 24 heures.',
    ctaBtn: 'Commencer gratuitement',
    ctaDfyBtn: 'Demander une installation 24h',
    footerText: 'Réservations en ligne & file d’attente pour entreprises modernes.',
    pwaWelcome: 'Bienvenue sur Noubba',
    pwaSub: 'Choisissez votre espace pour continuer.',
    installStarted: 'Installation en cours !',
    installIosHint:
      'Pour installer sur iPhone : appuyez sur "Partager" en bas de Safari, puis "Sur l’écran d’accueil".',
    waSupportMsg: "Bonjour, j'aimerais en savoir plus sur Noubba !",
    waDfyMsg:
      "Bonjour, je souhaite la configuration clé en main en 24h d'un système de réservation Noubba pour mon entreprise.",
  },
  en: {
    clientSpace: 'Track Turn',
    businessSpace: 'Business Portal',
    login: 'Log in',
    heroBadge: 'WhatsApp-First Booking + Live Walk-In Queue',
    heroTitlePrefix: 'Online booking for local businesses,',
    heroTitleAccent: 'built for speed.',
    heroSubtitle:
      'Share one clean link on Instagram, Google Maps, or WhatsApp. Customers lock an available time slot or join your live queue with zero app downloads.',
    createShopBtn: 'Start Free Now',
    dfyBtn: 'Done-For-You 24h Setup',
    installAppBtn: 'Install Client App',
    socialProof: 'Built for high-trust local service businesses',
    niches: ['Salons & Barbers', 'Dental & Clinics', 'Aesthetics & Spas', 'Auto & Detailing'],
    howItWorksTitle: 'How it works',
    howItWorksSubtitle:
      'A frictionless mobile booking experience that eliminates double-bookings and endless back-and-forth DMs.',
    step1Title: '1. Book in 10 Seconds',
    step1Desc:
      'Clients pick a service, date, and open time slot on your custom /book/your-business page and confirm directly on WhatsApp.',
    step2Title: '2. Zero Double-Bookings',
    step2Desc:
      'Slots lock automatically in real time based on your hours and staff. Block breaks or add phone bookings in one tap.',
    step3Title: '3. Walk-In Queue & TV Mode',
    step3Desc:
      'Handle walk-in traffic effortlessly with counter QR check-in, one-tap check-in from bookings, and a live waiting-room TV screen.',
    dashboardTitle: 'Appointments and walk-ins, one clean dashboard.',
    bullet1: 'Confirm bookings and send pre-filled WhatsApp reminders in one tap ($0 messaging fees).',
    bullet2: 'Move arriving appointments straight into your live queue and TV display.',
    bullet3: 'Customize your booking slug, currency (USD / EUR / DH), and working hours.',
    mockupTitle: 'Business Dashboard',
    mockupOpen: 'Live',
    mockupConfirmed: 'Confirmed • 2:30 PM',
    mockupPending: 'Pending • 3:00 PM',
    mockupRemind: 'WhatsApp Reminder',
    faqTitle: 'Frequently Asked Questions',
    q1: 'Do customers need to download an app or create an account?',
    a1: 'No! They tap your link or scan your counter QR code and book straight from Safari or Chrome in under 15 seconds.',
    q2: 'Are there per-message WhatsApp or SMS fees?',
    a2: 'Zero messaging fees. Noubba generates instant, pre-filled WhatsApp confirmation and reminder links at no marginal cost.',
    q3: 'Can it handle both scheduled appointments and walk-ins?',
    a3: 'Yes—you get a full online time-slot calendar plus a live digital walk-in queue in the exact same dashboard.',
    q4: 'Can you set up the entire booking system for my business?',
    a4: 'Yes! We offer a 24-hour Done-For-You setup including your branded booking page, services, staff hours, Google Maps button, and printable QR stand.',
    ctaTitle: 'Ready to stop losing bookings in DMs?',
    ctaSubtitle:
      'Launch your free booking page in minutes, or let us configure your entire system for you within 24 hours.',
    ctaBtn: 'Create Free Account',
    ctaDfyBtn: 'Book a 24h Done-For-You Setup',
    footerText: 'Online booking & live queue management for modern local businesses.',
    pwaWelcome: 'Welcome to Noubba',
    pwaSub: 'Choose your portal to continue.',
    installStarted: 'Installing app!',
    installIosHint:
      'To install on iPhone: tap the Share button at the bottom of Safari, then "Add to Home Screen".',
    waSupportMsg: 'Hi! I would like to learn more about Noubba.',
    waDfyMsg:
      'Hi! I saw Noubba and I want the 24-hour Done-For-You booking system setup for my business.',
  },
};

export default function Home() {
  const [lang, setLang] = useState<'fr' | 'en'>('fr');
  const t = translations[lang];

  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);
  const [isStandaloneUnauth, setIsStandaloneUnauth] = useState(false);
  const router = useRouter();

  useEffect(() => {
    // 1. URL ?lang=en|fr takes priority (great for YouTube Shorts links), then localStorage, then browser language
    const urlLang = new URLSearchParams(window.location.search).get('lang');
    const saved = localStorage.getItem('noubba_lang');
    if (urlLang === 'en' || urlLang === 'fr') {
      setLang(urlLang);
      localStorage.setItem('noubba_lang', urlLang);
    } else if (saved === 'en' || saved === 'fr') {
      setLang(saved);
    } else if (navigator.language?.toLowerCase().startsWith('en')) {
      setLang('en');
    }

    const checkAppMode = async () => {
      const isInstalledApp =
        window.matchMedia('(display-mode: standalone)').matches ||
        (window.navigator as any).standalone;

      if (isInstalledApp) {
        const {
          data: { session },
        } = await supabase.auth.getSession();

        if (session) {
          const { data: barber } = await supabase
            .from('barbers')
            .select('id')
            .eq('user_id', session.user.id)
            .single();

          if (barber) {
            router.push('/dashboard');
          } else {
            router.push('/client/dashboard');
          }
        } else {
          setIsStandaloneUnauth(true);
          setIsCheckingAuth(false);
        }
      } else {
        setIsCheckingAuth(false);
      }
    };

    checkAppMode();

    const handleBeforeInstallPrompt = (e: any) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };
    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    return () => window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
  }, [router]);

  const toggleLanguage = () => {
    const next = lang === 'fr' ? 'en' : 'fr';
    setLang(next);
    localStorage.setItem('noubba_lang', next);
  };

  const handleAppDownload = () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      deferredPrompt.userChoice.then((choiceResult: any) => {
        if (choiceResult.outcome === 'accepted') {
          toast.success(t.installStarted);
        }
        setDeferredPrompt(null);
      });
    } else {
      toast(t.installIosHint, {
        icon: '📱',
        duration: 6000,
        style: { borderRadius: '12px', background: '#1e293b', color: '#fff', maxWidth: '400px' },
      });
    }
  };

  const dfyWhatsAppUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(t.waDfyMsg)}`;
  const supportWhatsAppUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(t.waSupportMsg)}`;

  if (isCheckingAuth) {
    return (
      <div className="fixed inset-0 bg-slate-950 flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-amber-500/30 border-t-amber-500 rounded-full animate-spin" />
      </div>
    );
  }

  // Standalone PWA Screen
  if (isStandaloneUnauth) {
    return (
      <div className="fixed inset-0 bg-slate-950 flex flex-col justify-between p-6 overflow-y-auto font-sans text-white">
        <div className="absolute top-0 right-0 w-[30rem] h-[30rem] bg-amber-500/10 rounded-full blur-[100px] pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-[30rem] h-[30rem] bg-blue-500/10 rounded-full blur-[100px] pointer-events-none" />

        <div className="flex justify-end pt-2 relative z-10">
          <button
            onClick={toggleLanguage}
            className="px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/20 border border-white/20 text-white text-xs font-bold backdrop-blur-md transition-all flex items-center gap-1.5"
          >
            <Globe className="w-3.5 h-3.5 text-amber-400" />
            <span className="font-mono uppercase">{lang === 'fr' ? 'EN 🇬🇧' : 'FR 🇫🇷'}</span>
          </button>
        </div>

        <div className="relative z-10 w-full max-w-sm mx-auto text-center my-auto py-8">
          <div className="w-20 h-20 bg-gradient-to-br from-amber-400 to-amber-600 rounded-3xl flex items-center justify-center shadow-xl shadow-amber-500/20 mx-auto mb-6">
            <Calendar className="w-10 h-10 text-slate-950" />
          </div>
          <h1 className="text-3xl font-black text-white tracking-tight mb-2">{t.pwaWelcome}</h1>
          <p className="text-slate-400 font-medium text-sm mb-8">{t.pwaSub}</p>

          <div className="flex flex-col gap-4">
            <Link
              href="/client/dashboard"
              className="w-full h-16 bg-blue-600 hover:bg-blue-500 active:scale-[0.98] text-white font-black rounded-2xl transition-all shadow-xl shadow-blue-600/30 flex items-center justify-center gap-3 text-base"
            >
              <User className="w-5 h-5" /> {t.clientSpace}
            </Link>

            <Link
              href="/login"
              className="w-full h-16 bg-white/10 hover:bg-white/15 active:scale-[0.98] text-white font-bold rounded-2xl transition-all border border-white/10 flex items-center justify-center gap-3 text-base"
            >
              <Store className="w-5 h-5 text-amber-400" /> {t.businessSpace}
            </Link>
          </div>
        </div>

        <div className="relative z-10 text-center pb-4 text-xs text-slate-500">
          © {new Date().getFullYear()} Noubba • {t.footerText}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[100dvh] bg-slate-50 font-sans selection:bg-amber-200 relative">
      {/* FLOATING WHATSAPP SUPPORT BUTTON */}
      <a
        href={supportWhatsAppUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="fixed bottom-6 right-6 w-14 h-14 bg-[#25D366] text-white rounded-full flex items-center justify-center shadow-lg shadow-[#25D366]/40 hover:scale-110 transition-transform z-50"
        title="WhatsApp"
      >
        <MessageCircle className="w-7 h-7" />
      </a>

      {/* NAVBAR */}
      <nav className="absolute top-0 w-full px-4 sm:px-6 py-5 sm:py-6 flex justify-between items-center z-50 max-w-7xl mx-auto left-0 right-0 gap-2">
        <div className="flex items-center gap-2 shrink-0">
          <div className="w-8 h-8 sm:w-10 sm:h-10 bg-gradient-to-br from-amber-400 to-amber-600 rounded-xl flex items-center justify-center shadow-lg shadow-amber-500/20 shrink-0">
            <Calendar className="w-4 h-4 sm:w-5 sm:h-5 text-slate-900" />
          </div>
          <span className="font-black text-xl sm:text-2xl text-white tracking-tight">Noubba</span>
        </div>

        <div className="flex items-center gap-2 sm:gap-4 shrink-0">
          <button
            onClick={toggleLanguage}
            className="px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/20 border border-white/20 text-white text-xs font-bold backdrop-blur-md transition-all flex items-center gap-1.5"
            title="Switch language"
          >
            <Globe className="w-3.5 h-3.5 text-amber-400" />
            <span className="font-mono uppercase">{lang === 'fr' ? 'EN 🇬🇧' : 'FR 🇫🇷'}</span>
          </button>

          <Link
            href="/client/dashboard"
            className="hidden sm:inline text-slate-300 hover:text-white font-bold text-xs sm:text-sm transition-colors whitespace-nowrap"
          >
            {t.clientSpace}
          </Link>
          <Link
            href="/login"
            className="px-4 py-2 sm:px-6 sm:py-2.5 text-xs sm:text-sm font-bold text-slate-900 bg-white hover:bg-slate-100 rounded-full transition-all shadow-lg active:scale-95 shrink-0"
          >
            {t.login}
          </Link>
        </div>
      </nav>

      {/* HERO SECTION */}
      <div className="relative pt-32 pb-0 lg:pt-40 lg:pb-0 px-6 bg-slate-900 overflow-hidden rounded-b-[3rem] shadow-2xl">
        <div className="absolute top-0 right-0 w-[40rem] h-[40rem] bg-amber-500/10 rounded-full blur-[120px] -translate-y-1/2 translate-x-1/3 animate-pulse" />
        <div className="absolute bottom-0 left-0 w-[40rem] h-[40rem] bg-blue-500/10 rounded-full blur-[120px] translate-y-1/3 -translate-x-1/3" />

        <div className="relative z-10 max-w-4xl mx-auto text-center mt-4">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-amber-500/15 border border-amber-400/30 text-amber-300 text-xs font-bold mb-6">
            <Sparkles className="w-3.5 h-3.5" />
            {t.heroBadge}
          </div>

          <h1 className="text-4xl md:text-6xl lg:text-7xl font-black text-white tracking-tight leading-[1.08] mb-6">
            {t.heroTitlePrefix}{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-400 to-amber-600">
              {t.heroTitleAccent}
            </span>
          </h1>
          <p className="text-lg md:text-xl text-slate-400 mb-10 max-w-2xl mx-auto font-medium">
            {t.heroSubtitle}
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3.5">
            <Link
              href="/signup"
              className="w-full sm:w-auto px-8 py-4 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black rounded-2xl flex items-center justify-center gap-2 transition-all active:scale-95 shadow-[0_0_40px_-10px_rgba(245,158,11,0.5)] text-base sm:text-lg"
            >
              {t.createShopBtn} <ArrowRight className="w-5 h-5" />
            </Link>

            <a
              href={dfyWhatsAppUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full sm:w-auto px-7 py-4 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-2xl flex items-center justify-center gap-2 transition-all active:scale-95 shadow-lg shadow-emerald-600/20 text-base sm:text-lg"
            >
              <Zap className="w-5 h-5" /> {t.dfyBtn}
            </a>
          </div>

          <div className="mt-4">
            <button
              onClick={handleAppDownload}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-400 hover:text-white transition-colors"
            >
              <Smartphone className="w-3.5 h-3.5" /> {t.installAppBtn}
            </button>
          </div>

          {/* PHONE MOCKUP */}
          <div className="mt-14 mx-auto w-full max-w-3xl relative">
            <div className="relative mx-auto w-64 sm:w-80 h-[250px] sm:h-[300px] bg-slate-800 border-[6px] border-slate-700 rounded-t-[3rem] shadow-2xl overflow-hidden translate-y-10 group hover:translate-y-6 transition-transform duration-500">
              <div className="absolute top-0 left-1/2 -translate-x-1/2 w-32 h-6 bg-slate-700 rounded-b-2xl z-20" />
              <div className="w-full h-full bg-slate-50 pt-12 px-5 flex flex-col gap-3 relative">
                <div className="flex items-center justify-between mb-1">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 bg-slate-950 rounded-xl flex items-center justify-center">
                      <Calendar className="w-4 h-4 text-amber-400" />
                    </div>
                    <div className="text-left">
                      <div className="h-3 bg-slate-300 rounded-full w-20" />
                      <div className="h-2 bg-emerald-200 rounded-full w-14 mt-1.5" />
                    </div>
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <div className="py-2 rounded-xl bg-white border border-slate-200 text-xs font-bold text-slate-700">
                    14:00
                  </div>
                  <div className="py-2 rounded-xl bg-amber-400 text-xs font-black text-slate-950 shadow-xs">
                    14:30
                  </div>
                  <div className="py-2 rounded-xl bg-white border border-slate-200 text-xs font-bold text-slate-700">
                    15:00
                  </div>
                </div>
                <div className="w-full h-20 bg-emerald-50 border-2 border-emerald-200 rounded-2xl p-3.5 flex justify-between items-center">
                  <div className="flex flex-col gap-1.5 text-left">
                    <div className="w-24 h-3 bg-emerald-300 rounded-full" />
                    <div className="w-16 h-2 bg-emerald-200 rounded-full" />
                  </div>
                  <div className="w-9 h-9 bg-emerald-600 rounded-full flex items-center justify-center">
                    <CheckCircle2 className="w-5 h-5 text-white" />
                  </div>
                </div>
              </div>
              <div className="absolute bottom-0 left-0 w-full h-24 bg-gradient-to-t from-slate-900 to-transparent z-30" />
            </div>
          </div>
        </div>
      </div>

      {/* INDUSTRY-NEUTRAL NICHE STRIP */}
      <div className="py-12 border-b border-slate-200 bg-white">
        <div className="max-w-6xl mx-auto px-6 text-center">
          <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-6">
            {t.socialProof}
          </p>
          <div className="flex justify-center items-center gap-3 sm:gap-6 flex-wrap">
            {t.niches.map((niche) => (
              <div
                key={niche}
                className="flex items-center gap-2 px-4 py-2 rounded-full bg-slate-100 text-slate-800 font-bold text-sm"
              >
                <ShieldCheck className="w-4 h-4 text-amber-500" />
                {niche}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* HOW IT WORKS */}
      <div className="py-24 px-6 max-w-6xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-3xl font-black text-slate-900 mb-4 tracking-tight">
            {t.howItWorksTitle}
          </h2>
          <p className="text-slate-500 font-medium max-w-xl mx-auto">{t.howItWorksSubtitle}</p>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          <div className="bg-white p-8 rounded-[2.5rem] shadow-sm hover:shadow-xl border border-slate-100 hover:border-amber-200 transition-all duration-300 group hover:-translate-y-2">
            <div className="w-14 h-14 bg-amber-50 rounded-2xl flex items-center justify-center mb-6 border border-amber-100 group-hover:scale-110 group-hover:bg-amber-500 transition-all duration-300">
              <Calendar className="w-7 h-7 text-amber-500 group-hover:text-white transition-colors" />
            </div>
            <h3 className="text-xl font-black text-slate-900 mb-3">{t.step1Title}</h3>
            <p className="text-slate-500 font-medium leading-relaxed">{t.step1Desc}</p>
          </div>

          <div className="bg-white p-8 rounded-[2.5rem] shadow-sm hover:shadow-xl border border-slate-100 hover:border-blue-200 transition-all duration-300 group hover:-translate-y-2">
            <div className="w-14 h-14 bg-blue-50 rounded-2xl flex items-center justify-center mb-6 border border-blue-100 group-hover:scale-110 group-hover:bg-blue-600 transition-all duration-300">
              <Timer className="w-7 h-7 text-blue-500 group-hover:text-white transition-colors" />
            </div>
            <h3 className="text-xl font-black text-slate-900 mb-3">{t.step2Title}</h3>
            <p className="text-slate-500 font-medium leading-relaxed">{t.step2Desc}</p>
          </div>

          <div className="bg-white p-8 rounded-[2.5rem] shadow-sm hover:shadow-xl border border-slate-100 hover:border-emerald-200 transition-all duration-300 group hover:-translate-y-2">
            <div className="w-14 h-14 bg-emerald-50 rounded-2xl flex items-center justify-center mb-6 border border-emerald-100 group-hover:scale-110 group-hover:bg-emerald-500 transition-all duration-300">
              <QrCode className="w-7 h-7 text-emerald-500 group-hover:text-white transition-colors" />
            </div>
            <h3 className="text-xl font-black text-slate-900 mb-3">{t.step3Title}</h3>
            <p className="text-slate-500 font-medium leading-relaxed">{t.step3Desc}</p>
          </div>
        </div>
      </div>

      {/* DASHBOARD SHOWCASE */}
      <div className="py-20 px-6 bg-slate-900 text-white rounded-[3rem] max-w-6xl mx-auto mb-24 shadow-2xl relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,_var(--tw-gradient-stops))] from-slate-800 via-slate-900 to-black" />
        <div className="relative z-10 grid lg:grid-cols-2 gap-12 items-center">
          <div>
            <div className="w-14 h-14 bg-slate-800 rounded-2xl flex items-center justify-center mb-6 border border-slate-700">
              <LayoutDashboard className="w-7 h-7 text-amber-400" />
            </div>
            <h2 className="text-3xl sm:text-4xl font-black mb-6 tracking-tight">
              {t.dashboardTitle}
            </h2>
            <ul className="space-y-4 mb-8">
              <li className="flex items-start gap-3">
                <CheckCircle2 className="w-6 h-6 text-emerald-400 shrink-0" />
                <span className="text-slate-300 font-medium">{t.bullet1}</span>
              </li>
              <li className="flex items-start gap-3">
                <CheckCircle2 className="w-6 h-6 text-emerald-400 shrink-0" />
                <span className="text-slate-300 font-medium">{t.bullet2}</span>
              </li>
              <li className="flex items-start gap-3">
                <CheckCircle2 className="w-6 h-6 text-emerald-400 shrink-0" />
                <span className="text-slate-300 font-medium">{t.bullet3}</span>
              </li>
            </ul>
          </div>

          {/* BILINGUAL TABLET MOCKUP */}
          <div className="bg-slate-800 p-4 sm:p-6 rounded-3xl border border-slate-700 shadow-2xl transform rotate-1 hover:rotate-0 transition-transform duration-500">
            <div className="flex justify-between items-center mb-6 border-b border-slate-700 pb-4">
              <div className="font-black text-lg">{t.mockupTitle}</div>
              <div className="px-3 py-1 bg-emerald-500/20 text-emerald-400 rounded-full text-xs font-bold border border-emerald-500/30">
                {t.mockupOpen}
              </div>
            </div>
            <div className="space-y-3">
              <div className="bg-slate-900 p-4 rounded-xl flex justify-between items-center border border-slate-700">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 bg-amber-500 rounded-lg flex items-center justify-center font-black text-slate-900 text-xs">
                    #A4F
                  </div>
                  <div>
                    <div className="font-bold text-sm">Karim T.</div>
                    <div className="text-xs text-emerald-400 font-semibold">{t.mockupConfirmed}</div>
                  </div>
                </div>
                <div className="px-3 py-1.5 bg-emerald-500/15 text-emerald-300 rounded-lg text-xs font-bold">
                  {t.mockupRemind}
                </div>
              </div>
              <div className="bg-slate-800 p-4 rounded-xl flex justify-between items-center border border-slate-600">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 bg-slate-700 rounded-lg flex items-center justify-center font-black text-xs">
                    #B8C
                  </div>
                  <div>
                    <div className="font-bold text-sm">Sarah M.</div>
                    <div className="text-xs text-amber-400 font-semibold">{t.mockupPending}</div>
                  </div>
                </div>
                <div className="px-3 py-1.5 bg-amber-500 text-slate-950 rounded-lg text-xs font-black">
                  OK
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* FAQ SECTION */}
      <div className="py-12 px-6 max-w-4xl mx-auto mb-24">
        <div className="text-center mb-12">
          <div className="w-14 h-14 bg-slate-100 rounded-2xl flex items-center justify-center mb-6 mx-auto">
            <HelpCircle className="w-7 h-7 text-slate-600" />
          </div>
          <h2 className="text-3xl font-black text-slate-900 tracking-tight">{t.faqTitle}</h2>
        </div>
        <div className="grid sm:grid-cols-2 gap-6">
          <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
            <h4 className="font-black text-slate-900 mb-2">{t.q1}</h4>
            <p className="text-slate-500 text-sm font-medium leading-relaxed">{t.a1}</p>
          </div>
          <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
            <h4 className="font-black text-slate-900 mb-2">{t.q2}</h4>
            <p className="text-slate-500 text-sm font-medium leading-relaxed">{t.a2}</p>
          </div>
          <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
            <h4 className="font-black text-slate-900 mb-2">{t.q3}</h4>
            <p className="text-slate-500 text-sm font-medium leading-relaxed">{t.a3}</p>
          </div>
          <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
            <h4 className="font-black text-slate-900 mb-2">{t.q4}</h4>
            <p className="text-slate-500 text-sm font-medium leading-relaxed">{t.a4}</p>
          </div>
        </div>
      </div>

      {/* CTA SECTION */}
      <div className="px-6 pb-24 max-w-5xl mx-auto">
        <div className="bg-slate-900 rounded-[3rem] p-10 md:p-16 text-center relative overflow-hidden shadow-2xl">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_bottom_left,_var(--tw-gradient-stops))] from-amber-500/20 via-slate-900 to-black" />
          <div className="relative z-10">
            <h2 className="text-3xl md:text-4xl font-black text-white mb-4 tracking-tight">
              {t.ctaTitle}
            </h2>
            <p className="text-slate-400 font-medium mb-8 max-w-lg mx-auto">{t.ctaSubtitle}</p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3.5">
              <Link
                href="/signup"
                className="w-full sm:w-auto inline-flex px-8 py-4 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black rounded-2xl items-center justify-center gap-2 transition-all active:scale-95 text-base shadow-[0_0_30px_-10px_rgba(245,158,11,0.5)]"
              >
                {t.ctaBtn} <ArrowRight className="w-5 h-5" />
              </Link>
              <a
                href={dfyWhatsAppUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full sm:w-auto inline-flex px-7 py-4 bg-white/10 hover:bg-white/20 text-white font-bold rounded-2xl items-center justify-center gap-2 transition-all border border-white/15 active:scale-95 text-base"
              >
                <MessageCircle className="w-5 h-5 text-emerald-400" />
                {t.ctaDfyBtn}
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* FOOTER */}
      <footer className="border-t border-slate-200 bg-white py-10 px-6 text-center">
        <div className="flex items-center justify-center gap-2 mb-4">
          <div className="w-8 h-8 bg-amber-500 rounded-lg flex items-center justify-center">
            <Calendar className="w-4 h-4 text-slate-900" />
          </div>
          <span className="font-black text-xl text-slate-900 tracking-tight">Noubba</span>
        </div>
        <p className="text-slate-400 text-sm font-medium">
          © {new Date().getFullYear()} Noubba. {t.footerText}
        </p>
      </footer>
    </div>
  );
}