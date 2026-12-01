'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { toast } from 'react-hot-toast';
import { Mail, Lock, ArrowRight, Store, User, ChevronLeft, Phone, Globe } from 'lucide-react';

const translations = {
  fr: {
    title: 'Créer votre espace.',
    subtitle: 'Lancez votre page de réservation en ligne en 2 minutes.',
    googleBtn: "S'inscrire avec Google",
    orEmail: 'Ou avec Email',
    businessLabel: "Nom de l'entreprise",
    businessPlaceholder: 'Ex: Studio Atlas, Clinique Dr. Amine...',
    ownerLabel: 'Votre Nom',
    ownerPlaceholder: 'Ex: Karim',
    phoneLabel: 'Numéro WhatsApp Pro',
    phonePlaceholder: '06 00 00 00 00',
    emailLabel: 'Adresse Email',
    emailPlaceholder: 'contact@entreprise.com',
    passwordLabel: 'Mot de passe',
    alreadyAccount: 'Déjà un compte ?',
    loginLink: 'Se connecter',
    submitBtn: 'Créer mon compte',
    creating: 'Création de votre espace...',
    created: 'Compte prêt ! Redirection...',
    errProfile: 'Erreur lors de la création du profil.',
    errGoogle: 'Erreur avec Google.',
    defaultStaff: 'Responsable',
  },
  en: {
    title: 'Create your workspace.',
    subtitle: 'Launch your WhatsApp-first booking page in 2 minutes.',
    googleBtn: 'Sign up with Google',
    orEmail: 'Or with Email',
    businessLabel: 'Business Name',
    businessPlaceholder: 'Ex: Studio Atlas, Bright Dental, Pro Detailing...',
    ownerLabel: 'Your Name',
    ownerPlaceholder: 'Ex: Alex',
    phoneLabel: 'Business WhatsApp Number',
    phonePlaceholder: '+1 555 000 0000 or 06 00 00 00 00',
    emailLabel: 'Email Address',
    emailPlaceholder: 'hello@yourbusiness.com',
    passwordLabel: 'Password',
    alreadyAccount: 'Already have an account?',
    loginLink: 'Log in',
    submitBtn: 'Create Free Account',
    creating: 'Creating your workspace...',
    created: 'Workspace ready!',
    errProfile: 'Error creating business profile.',
    errGoogle: 'Google sign-in error.',
    defaultStaff: 'Primary Staff',
  },
};

export default function Signup() {
  const [lang, setLang] = useState<'fr' | 'en'>('fr');
  const t = translations[lang];

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [shopName, setShopName] = useState('');
  const [ownerName, setOwnerName] = useState('');
  const [ownerPhone, setOwnerPhone] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  useEffect(() => {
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
  }, []);

  const toggleLanguage = () => {
    const next = lang === 'fr' ? 'en' : 'fr';
    setLang(next);
    localStorage.setItem('noubba_lang', next);
  };

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    const toastId = toast.loading(t.creating);

    const { data: authData, error: authError } = await supabase.auth.signUp({
      email: email.trim().toLowerCase(),
      password,
    });

    if (authError) {
      toast.error(authError.message, { id: toastId });
      setIsLoading(false);
      return;
    }

    if (authData.user) {
      const { data: barberData, error: dbError } = await supabase
        .from('barbers')
        .insert([
          {
            user_id: authData.user.id,
            shop_name: shopName.trim(),
            owner_name: ownerName.trim(),
            owner_phone: ownerPhone.trim() || null,
            approval_status: 'approved',
            is_active: true,
            booking_enabled: true,
            currency: lang === 'en' ? 'USD' : 'DH',
          },
        ])
        .select()
        .single();

      if (dbError) {
        toast.error(t.errProfile, { id: toastId });
      } else if (barberData) {
        await supabase.from('staff').insert([
          {
            barber_id: barberData.id,
            name: ownerName.trim() || t.defaultStaff,
            access_pin: String(Math.floor(1000 + Math.random() * 9000)),
            is_available: true,
          },
        ]);

        toast.success(t.created, { id: toastId });
        router.push('/dashboard');
      }
    }
    setIsLoading(false);
  };

  const handleGoogleSignup = async () => {
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: `${window.location.origin}/dashboard` },
    });
    if (error) toast.error(t.errGoogle);
  };

  return (
    <div className="min-h-[100dvh] bg-slate-50 flex flex-col relative font-sans">
      <div className="h-[28vh] w-full bg-slate-900 relative flex flex-col justify-center px-6 overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,_var(--tw-gradient-stops))] from-slate-800 via-slate-900 to-black" />
        <Link
          href="/"
          className="absolute top-6 left-6 w-10 h-10 bg-white/10 border border-white/20 rounded-full flex items-center justify-center text-slate-300 hover:text-white active:scale-95 transition-all backdrop-blur-md z-20"
        >
          <ChevronLeft className="w-5 h-5 pr-0.5" />
        </Link>
        <button
          onClick={toggleLanguage}
          className="absolute top-6 right-6 px-3 py-1.5 rounded-full bg-white/10 border border-white/20 text-white text-xs font-bold backdrop-blur-md z-20 flex items-center gap-1.5"
        >
          <Globe className="w-3.5 h-3.5 text-amber-400" />
          <span className="font-mono uppercase">{lang === 'fr' ? 'EN 🇬🇧' : 'FR 🇫🇷'}</span>
        </button>

        <div className="relative z-10 mt-6 max-w-md mx-auto w-full">
          <div className="w-12 h-12 bg-amber-400 rounded-2xl flex items-center justify-center mb-3 shadow-lg shadow-amber-500/20">
            <Store className="w-6 h-6 text-slate-900" />
          </div>
          <h1 className="text-3xl font-black text-white tracking-tight leading-none mb-1.5">
            {t.title}
          </h1>
          <p className="text-slate-400 font-medium text-sm">{t.subtitle}</p>
        </div>
      </div>

      <div className="flex-1 bg-slate-50 rounded-t-[2.5rem] -mt-6 relative z-20 px-6 pt-8 pb-36 shadow-[0_-10px_40px_rgba(0,0,0,0.2)] overflow-y-auto">
        <div className="max-w-md mx-auto">
          <button
            onClick={handleGoogleSignup}
            type="button"
            className="w-full bg-white border border-slate-200 text-slate-900 font-bold py-4 px-4 rounded-2xl shadow-sm flex items-center justify-center gap-3 active:scale-[0.98] transition-all mb-6"
          >
            <svg className="w-6 h-6" viewBox="0 0 24 24">
              <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
              <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
              <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
            </svg>
            {t.googleBtn}
          </button>

          <div className="flex items-center gap-4 mb-6">
            <div className="h-px bg-slate-200 flex-1" />
            <span className="text-slate-400 text-xs font-bold uppercase tracking-wider">
              {t.orEmail}
            </span>
            <div className="h-px bg-slate-200 flex-1" />
          </div>

          <form id="signup-form" onSubmit={handleSignup} className="space-y-4">
            <div className="bg-white border border-slate-200 rounded-2xl p-4 focus-within:border-slate-900 focus-within:ring-1 focus-within:ring-slate-900 transition-all shadow-sm flex items-center gap-4">
              <div className="w-10 h-10 bg-slate-50 rounded-xl flex items-center justify-center shrink-0">
                <Store className="w-5 h-5 text-slate-400" />
              </div>
              <div className="flex-1">
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-0.5">
                  {t.businessLabel}
                </label>
                <input
                  type="text"
                  required
                  value={shopName}
                  onChange={(e) => setShopName(e.target.value)}
                  className="w-full bg-transparent border-none p-0 text-base font-bold text-slate-900 placeholder-slate-300 focus:ring-0 outline-none"
                  placeholder={t.businessPlaceholder}
                />
              </div>
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl p-4 focus-within:border-slate-900 focus-within:ring-1 focus-within:ring-slate-900 transition-all shadow-sm flex items-center gap-4">
              <div className="w-10 h-10 bg-slate-50 rounded-xl flex items-center justify-center shrink-0">
                <User className="w-5 h-5 text-slate-400" />
              </div>
              <div className="flex-1">
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-0.5">
                  {t.ownerLabel}
                </label>
                <input
                  type="text"
                  required
                  value={ownerName}
                  onChange={(e) => setOwnerName(e.target.value)}
                  className="w-full bg-transparent border-none p-0 text-base font-bold text-slate-900 placeholder-slate-300 focus:ring-0 outline-none"
                  placeholder={t.ownerPlaceholder}
                />
              </div>
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl p-4 focus-within:border-slate-900 focus-within:ring-1 focus-within:ring-slate-900 transition-all shadow-sm flex items-center gap-4">
              <div className="w-10 h-10 bg-slate-50 rounded-xl flex items-center justify-center shrink-0">
                <Phone className="w-5 h-5 text-slate-400" />
              </div>
              <div className="flex-1">
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-0.5">
                  {t.phoneLabel}
                </label>
                <input
                  type="tel"
                  required
                  value={ownerPhone}
                  onChange={(e) => setOwnerPhone(e.target.value)}
                  className="w-full bg-transparent border-none p-0 text-base font-bold text-slate-900 placeholder-slate-300 focus:ring-0 outline-none"
                  placeholder={t.phonePlaceholder}
                />
              </div>
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl p-4 focus-within:border-slate-900 focus-within:ring-1 focus-within:ring-slate-900 transition-all shadow-sm flex items-center gap-4">
              <div className="w-10 h-10 bg-slate-50 rounded-xl flex items-center justify-center shrink-0">
                <Mail className="w-5 h-5 text-slate-400" />
              </div>
              <div className="flex-1">
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-0.5">
                  {t.emailLabel}
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-transparent border-none p-0 text-base font-bold text-slate-900 placeholder-slate-300 focus:ring-0 outline-none"
                  placeholder={t.emailPlaceholder}
                />
              </div>
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl p-4 focus-within:border-slate-900 focus-within:ring-1 focus-within:ring-slate-900 transition-all shadow-sm flex items-center gap-4 relative">
              <div className="w-10 h-10 bg-slate-50 rounded-xl flex items-center justify-center shrink-0">
                <Lock className="w-5 h-5 text-slate-400" />
              </div>
              <div className="flex-1">
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-0.5">
                  {t.passwordLabel}
                </label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-transparent border-none p-0 text-base font-bold text-slate-900 placeholder-slate-300 focus:ring-0 outline-none"
                  placeholder="••••••••"
                />
              </div>
            </div>
          </form>

          <div className="mt-8 text-center">
            <p className="text-slate-500 text-sm font-medium">
              {t.alreadyAccount}{' '}
              <Link href="/login" className="text-slate-900 font-bold hover:underline">
                {t.loginLink}
              </Link>
            </p>
          </div>
        </div>
      </div>

      <div className="fixed bottom-0 left-0 right-0 p-4 bg-white/90 backdrop-blur-xl border-t border-slate-100 z-50 pb-8 shadow-[0_-10px_20px_rgba(0,0,0,0.03)]">
        <div className="max-w-md mx-auto">
          <button
            type="submit"
            form="signup-form"
            disabled={isLoading}
            className="w-full h-16 bg-amber-500 active:bg-amber-400 disabled:bg-slate-300 text-slate-900 font-black rounded-2xl transition-colors text-lg flex justify-center items-center gap-2"
          >
            {isLoading ? (
              <div className="w-5 h-5 border-2 border-slate-900/30 border-t-slate-900 rounded-full animate-spin" />
            ) : (
              <>
                {t.submitBtn} <ArrowRight className="w-5 h-5" />
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}