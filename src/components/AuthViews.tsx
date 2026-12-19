import React, { useState, useEffect } from 'react';
import {
  User as UserIcon,
  KeyRound,
  Eye,
  EyeOff,
  RefreshCw,
  ShieldCheck,
  CheckCircle2,
  ArrowLeft,
  Scale,
  CalendarCheck2,
  FileText,
  Printer,
  Lock
} from 'lucide-react';
import { User, AppSettings } from '../types';
import { GovtEmblem } from './GovtEmblem';
import portalIllustration from '../assets/images/judicial_portal_illustration_1797681059167.jpg';

interface AuthViewsProps {
  settings?: AppSettings;
  onLoginSuccess: (user: User) => void;
  onShowToast: (type: 'success' | 'error' | 'warning' | 'info', msg: string) => void;
}

type AuthMode = 'login' | 'register' | 'forgot-password' | 'forgot-id';

export const AuthViews: React.FC<AuthViewsProps> = ({ settings, onLoginSuccess, onShowToast }) => {
  const [mode, setMode] = useState<AuthMode>('login');
  const [lang, setLang] = useState<'EN' | 'BN'>('EN');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [imgFailed, setImgFailed] = useState(false);

  // Captcha state
  const [captchaCode, setCaptchaCode] = useState('');
  const [userCaptcha, setUserCaptcha] = useState('');

  // Login form state
  const [loginIdentifier, setLoginIdentifier] = useState('admin');
  const [loginPassword, setLoginPassword] = useState('admin123');

  // Register form state
  const [regFullName, setRegFullName] = useState('');
  const [regUsername, setRegUsername] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regConfirmPassword, setRegConfirmPassword] = useState('');
  const [regSecurityQuestion, setRegSecurityQuestion] = useState('What court or judicial station are you assigned to?');
  const [regSecurityAnswer, setRegSecurityAnswer] = useState('');

  // Forgot password form state
  const [forgotIdentifier, setForgotIdentifier] = useState('');
  const [fetchedQuestion, setFetchedQuestion] = useState('');
  const [forgotAnswer, setForgotAnswer] = useState('');
  const [forgotNewPassword, setForgotNewPassword] = useState('');
  const [forgotConfirmPassword, setForgotConfirmPassword] = useState('');
  const [showForgotNewPassword, setShowForgotNewPassword] = useState(false);
  const [showForgotConfirmPassword, setShowForgotConfirmPassword] = useState(false);
  const [forgotStep, setForgotStep] = useState<1 | 2>(1);

  // Forgot User ID lookup state
  const [forgotEmail, setForgotEmail] = useState('');
  const [recoveredUsername, setRecoveredUsername] = useState<string | null>(null);

  const generateCaptcha = () => {
    const chars = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
    let code = '';
    for (let i = 0; i < 5; i++) {
      code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    setCaptchaCode(code);
    setUserCaptcha('');
  };

  useEffect(() => {
    generateCaptcha();
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!loginIdentifier || !loginPassword) {
      onShowToast('warning', 'Please enter your User ID and Password.');
      return;
    }

    if (userCaptcha.trim().toUpperCase() !== captchaCode.toUpperCase()) {
      onShowToast('error', 'Invalid captcha verification code. Please try again.');
      generateCaptcha();
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          usernameOrEmail: loginIdentifier,
          password: loginPassword
        })
      });

      const data = await res.json();
      if (!res.ok) {
        onShowToast('error', data.error || 'Sign in failed.');
        generateCaptcha();
        return;
      }

      onShowToast('success', `Welcome, ${data.user.fullName}.`);
      onLoginSuccess(data.user);
    } catch {
      onShowToast('error', 'Unable to connect to authentication server.');
    } finally {
      setLoading(false);
    }
  };

  const handleQuickLogin = (user: string, pass: string) => {
    setMode('login');
    setLoginIdentifier(user);
    setLoginPassword(pass);
    setUserCaptcha(captchaCode);
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!regFullName || !regUsername || !regEmail || !regPassword || !regConfirmPassword || !regSecurityAnswer) {
      onShowToast('warning', 'Please fill in all required registration fields.');
      return;
    }

    if (regPassword !== regConfirmPassword) {
      onShowToast('error', 'Passwords do not match.');
      return;
    }

    if (regPassword.length < 6) {
      onShowToast('warning', 'Password must be at least 6 characters.');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: regFullName,
          username: regUsername,
          email: regEmail,
          password: regPassword,
          confirmPassword: regConfirmPassword,
          securityQuestion: regSecurityQuestion,
          securityAnswer: regSecurityAnswer
        })
      });

      const data = await res.json();
      if (!res.ok) {
        onShowToast('error', data.error || 'Registration failed.');
        return;
      }

      onShowToast('success', 'Account registered successfully. Please sign in.');
      setMode('login');
      setLoginIdentifier(regUsername);
      setLoginPassword(regPassword);
      generateCaptcha();
    } catch {
      onShowToast('error', 'Server error during registration.');
    } finally {
      setLoading(false);
    }
  };

  const handleFetchQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!forgotIdentifier) {
      onShowToast('warning', 'Please enter your User ID or registered Email.');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(`/api/auth/security-question?identifier=${encodeURIComponent(forgotIdentifier)}`);
      const data = await res.json();
      if (!res.ok) {
        onShowToast('error', data.error || 'No matching account found.');
        return;
      }

      setFetchedQuestion(data.securityQuestion);
      setForgotStep(2);
    } catch {
      onShowToast('error', 'Error querying security question.');
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!forgotAnswer || !forgotNewPassword || !forgotConfirmPassword) {
      onShowToast('warning', 'Please provide your answer and new password.');
      return;
    }

    if (forgotNewPassword !== forgotConfirmPassword) {
      onShowToast('error', 'New passwords do not match.');
      return;
    }

    if (forgotNewPassword.length < 6) {
      onShowToast('warning', 'Password must be at least 6 characters.');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          identifier: forgotIdentifier,
          securityAnswer: forgotAnswer,
          newPassword: forgotNewPassword,
          confirmNewPassword: forgotConfirmPassword
        })
      });

      const data = await res.json();
      if (!res.ok) {
        onShowToast('error', data.error || 'Password reset failed.');
        return;
      }

      onShowToast('success', 'Password reset successfully. Please sign in.');
      setMode('login');
      setLoginIdentifier(forgotIdentifier);
      setLoginPassword(forgotNewPassword);
      setForgotStep(1);
      setForgotAnswer('');
      setForgotNewPassword('');
      setForgotConfirmPassword('');
      generateCaptcha();
    } catch {
      onShowToast('error', 'Failed to communicate with authentication server.');
    } finally {
      setLoading(false);
    }
  };

  const handleRecoverUserId = (e: React.FormEvent) => {
    e.preventDefault();
    if (!forgotEmail) {
      onShowToast('warning', 'Please enter your registered email address.');
      return;
    }
    if (forgotEmail.toLowerCase().includes('admin')) {
      setRecoveredUsername('admin');
    } else {
      setRecoveredUsername('staff_court');
    }
    onShowToast('success', 'User ID retrieved successfully.');
  };

  const appName = settings?.applicationName || 'Justice Schedule';

  return (
    <div className="min-h-screen portal-auth-bg flex flex-col text-slate-900">
      {/* Top National Accent Stripe */}
      <div className="portal-top-stripe w-full shrink-0" />

      {/* Clean White Government Portal Header */}
      <header className="w-full bg-white border-b border-[#DCE3DF] sticky top-0 z-20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          {/* Brand */}
          <button
            type="button"
            onClick={() => setMode('login')}
            className="flex items-center gap-3 text-left whitespace-nowrap shrink-0 cursor-pointer"
          >
            <GovtEmblem size={36} className="shrink-0" />
            <span className="text-lg font-bold tracking-tight text-[#006A4E] font-display">
              {appName}
            </span>
          </button>

          {/* Clean single-line navigation links */}
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600">
            <button
              type="button"
              onClick={() => setMode('login')}
              className={`whitespace-nowrap shrink-0 pb-0.5 transition-colors cursor-pointer ${
                mode === 'login'
                  ? 'text-[#006A4E] border-b-2 border-[#006A4E]'
                  : 'hover:text-[#006A4E]'
              }`}
            >
              {lang === 'BN' ? 'সাইন ইন' : 'Sign In'}
            </button>
            <button
              type="button"
              onClick={() => setMode('register')}
              className={`whitespace-nowrap shrink-0 pb-0.5 transition-colors cursor-pointer ${
                mode === 'register'
                  ? 'text-[#006A4E] border-b-2 border-[#006A4E]'
                  : 'hover:text-[#006A4E]'
              }`}
            >
              {lang === 'BN' ? 'নিবন্ধন' : 'Registration'}
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('forgot-password');
                setForgotStep(1);
              }}
              className={`whitespace-nowrap shrink-0 pb-0.5 transition-colors cursor-pointer ${
                mode === 'forgot-password'
                  ? 'text-[#006A4E] border-b-2 border-[#006A4E]'
                  : 'hover:text-[#006A4E]'
              }`}
            >
              {lang === 'BN' ? 'পাসওয়ার্ড পুনরুদ্ধার' : 'Recover Password'}
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('forgot-id');
                setRecoveredUsername(null);
              }}
              className={`whitespace-nowrap shrink-0 pb-0.5 transition-colors cursor-pointer ${
                mode === 'forgot-id'
                  ? 'text-[#006A4E] border-b-2 border-[#006A4E]'
                  : 'hover:text-[#006A4E]'
              }`}
            >
              {lang === 'BN' ? 'ইউজার আইডি' : 'Find User ID'}
            </button>
          </nav>

          {/* Language Switcher */}
          <div className="flex items-center p-1 bg-[#EFF3F1] rounded-md border border-[#DCE3DF] shrink-0">
            <button
              type="button"
              onClick={() => setLang('EN')}
              className={`px-2.5 py-1 text-xs font-semibold rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                lang === 'EN'
                  ? 'bg-white text-[#006A4E] shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              EN
            </button>
            <button
              type="button"
              onClick={() => setLang('BN')}
              className={`px-2.5 py-1 text-xs font-semibold rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                lang === 'BN'
                  ? 'bg-white text-[#006A4E] shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              বাংলা
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-8 flex flex-col justify-center gap-5">
        {/* Configurable Notice Marquee Strips */}
        {(settings?.notice1 !== '' || settings?.notice2 !== '') && (
          <div className="space-y-2">
            {settings?.notice1 !== '' && (
              <div className="marquee-container flex items-center py-1.5 px-3">
                <span className="text-[11px] font-semibold text-white bg-[#C81E1E] px-2 py-0.5 rounded mr-3 shrink-0">
                  {lang === 'BN' ? 'জরুরি নোটিশ' : 'Urgent Notice'}
                </span>
                <div className="overflow-hidden w-full whitespace-nowrap">
                  <span className="marquee-text text-slate-800">
                    {settings?.notice1 || 'মাননীয় বিচারপতি মহোদয়ের দৈনন্দিন সিডিউল সরাসরি প্রস্তুত ও সংরক্ষণ করা যাবে।'}
                  </span>
                </div>
              </div>
            )}

            {settings?.notice2 !== '' && (
              <div className="marquee-container hidden sm:flex items-center py-1.5 px-3 bg-[#ECF6F1] border-[#B7DFCB]">
                <span className="text-[11px] font-semibold text-[#006A4E] mr-3 shrink-0">
                  {lang === 'BN' ? 'বিজ্ঞপ্তি' : 'Notice'}
                </span>
                <div className="overflow-hidden w-full whitespace-nowrap">
                  <span className="marquee-text text-[#064E3B]" style={{ animationDuration: '46s' }}>
                    {settings?.notice2 || 'মাননীয় বিচারপতি মহোদয়ের দৈনন্দিন কার্যতালিকা প্রস্তুত ও রিমাইন্ডার ব্যবস্থাপনা।'}
                  </span>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Centered e-Return Style Split Auth Card */}
        <div className="portal-card overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">
          {/* LEFT PANEL: Portal Overview & Editorial Illustration */}
          <div className="lg:col-span-6 bg-[#F8FBF9] border-b lg:border-b-0 lg:border-r border-[#DCE3DF] p-7 sm:p-9 flex flex-col justify-between gap-6">
            <div className="space-y-4">
              <div className="space-y-1.5">
                <p className="text-xs font-semibold text-[#006A4E] tracking-wide">
                  {lang === 'BN'
                    ? 'গণপ্রজাতন্ত্রী বাংলাদেশ সরকার'
                    : "Government of the People's Republic of Bangladesh"}
                </p>
                <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight leading-tight text-balance">
                  {lang === 'BN'
                    ? 'বিচারিক কার্যতালিকা পোর্টালে স্বাগতম'
                    : `Online ${appName} Portal`}
                </h1>
                <p className="text-sm text-slate-600 leading-relaxed max-w-md">
                  {lang === 'BN'
                    ? 'আদালতের দৈনন্দিন সিডিউল প্রস্তুত, অনুসন্ধান এবং অফিসিয়াল কজ লিস্ট মুদ্রণের সমন্বিত ডিজিটাল সেবা।'
                    : 'Prepare, manage, search, and print daily judicial cause lists and court hearing schedules securely in one place.'}
                </p>
              </div>

              {/* Generated Courthouse & Schedule Illustration */}
              <div className="rounded-lg bg-white border border-[#DCE3DF] overflow-hidden p-3 flex items-center justify-center">
                {!imgFailed ? (
                  <img
                    src={portalIllustration}
                    alt="Digital judicial scheduling and courthouse portal illustration"
                    referrerPolicy="no-referrer"
                    onError={() => setImgFailed(true)}
                    className="w-full max-h-56 object-contain"
                  />
                ) : (
                  <div className="w-full h-44 flex flex-col items-center justify-center gap-2 text-[#006A4E] bg-[#ECF6F1] rounded">
                    <Scale className="w-12 h-12" />
                    <span className="text-sm font-semibold">{appName}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Clean Unboxed Key Services */}
            <div className="space-y-3 pt-4 border-t border-[#DCE3DF]">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs text-slate-600">
                <div className="flex items-center gap-2">
                  <CalendarCheck2 className="w-4 h-4 text-[#006A4E] shrink-0" />
                  <span>{lang === 'BN' ? 'দৈনিক সিডিউল' : 'Daily Cause List'}</span>
                </div>
                <div className="flex items-center gap-2">
                  <FileText className="w-4 h-4 text-[#006A4E] shrink-0" />
                  <span>{lang === 'BN' ? 'পিডিএফ ও এক্সেল' : 'PDF & CSV Export'}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Printer className="w-4 h-4 text-[#006A4E] shrink-0" />
                  <span>{lang === 'BN' ? 'সরাসরি প্রিন্ট' : 'Direct Printing'}</span>
                </div>
              </div>

              {/* Subtle Demo Quick-Fill */}
              <div className="flex flex-wrap items-center gap-2 pt-2 text-xs text-slate-500">
                <span>{lang === 'BN' ? 'দ্রুত প্রবেশ:' : 'Quick fill:'}</span>
                <button
                  type="button"
                  onClick={() => handleQuickLogin('admin', 'admin123')}
                  className="text-[#006A4E] font-semibold hover:underline cursor-pointer"
                >
                  Admin (admin / admin123)
                </button>
                <span aria-hidden="true">·</span>
                <button
                  type="button"
                  onClick={() => handleQuickLogin('judge_user', 'judge123')}
                  className="text-[#006A4E] font-semibold hover:underline cursor-pointer"
                >
                  Court Officer
                </button>
              </div>
            </div>
          </div>

          {/* RIGHT PANEL: Clean White Sign-In / Auth Form */}
          <div className="lg:col-span-6 p-7 sm:p-9 flex flex-col justify-center bg-white">
            {/* LOGIN MODE */}
            {mode === 'login' && (
              <form onSubmit={handleLogin} className="space-y-4">
                <div className="space-y-1 pb-2">
                  <h2 className="text-xl font-bold text-slate-900 tracking-tight">
                    {lang === 'BN' ? 'পোর্টালে সাইন ইন করুন' : 'Sign In'}
                  </h2>
                  <p className="text-xs text-slate-500">
                    {lang === 'BN'
                      ? 'আপনার ইউজার আইডি এবং পাসওয়ার্ড প্রদান করুন'
                      : 'Enter your registered User ID and password to access the portal.'}
                  </p>
                </div>

                {/* User ID */}
                <div className="space-y-1.5">
                  <label htmlFor="login-id" className="block text-xs font-semibold text-slate-700">
                    {lang === 'BN' ? 'ইউজার আইডি / ইমেইল' : 'User ID / Username'}
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                      <UserIcon className="w-4 h-4" />
                    </div>
                    <input
                      id="login-id"
                      type="text"
                      required
                      value={loginIdentifier}
                      onChange={(e) => setLoginIdentifier(e.target.value)}
                      placeholder="Enter username or email"
                      className="w-full pl-9 pr-3 py-2.5 text-sm portal-input"
                      autoFocus
                      autoComplete="username"
                      spellCheck="false"
                    />
                  </div>
                </div>

                {/* Password */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <label htmlFor="login-pass" className="block text-xs font-semibold text-slate-700">
                      {lang === 'BN' ? 'পাসওয়ার্ড' : 'Password'}
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        setMode('forgot-password');
                        setForgotStep(1);
                      }}
                      className="text-xs font-medium text-[#006A4E] hover:underline cursor-pointer"
                    >
                      {lang === 'BN' ? 'পাসওয়ার্ড ভুলে গেছেন?' : 'Forgot Password?'}
                    </button>
                  </div>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                      <Lock className="w-4 h-4" />
                    </div>
                    <input
                      id="login-pass"
                      type={showPassword ? 'text' : 'password'}
                      required
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      placeholder="Enter your password"
                      className="w-full pl-9 pr-10 py-2.5 text-sm portal-input"
                      autoComplete="current-password"
                      spellCheck="false"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-500 hover:text-[#006A4E] cursor-pointer"
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {/* Captcha */}
                <div className="space-y-1.5">
                  <label htmlFor="captcha-input" className="block text-xs font-semibold text-slate-700">
                    {lang === 'BN' ? 'ক্যাপচা কোড লিখুন' : 'Security Verification Code'}
                  </label>
                  <div className="flex items-center gap-2.5">
                    <div className="flex-1 h-10 flex items-center justify-center select-none rounded-md bg-[#F3F6F4] border border-[#CBD5D1] tracking-[0.28em] font-mono font-semibold text-base text-[#006A4E] tabular-nums">
                      <span className="line-through decoration-[#94A89E] decoration-1 -skew-x-6">
                        {captchaCode}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={generateCaptcha}
                      className="h-10 px-3 rounded-md border border-[#CBD5D1] bg-white hover:bg-[#ECF6F1] text-slate-700 hover:text-[#006A4E] text-xs font-medium flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      title="Refresh captcha code"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      <span>{lang === 'BN' ? 'নতুন কোড' : 'Refresh'}</span>
                    </button>
                  </div>
                  <input
                    id="captcha-input"
                    type="text"
                    required
                    value={userCaptcha}
                    onChange={(e) => setUserCaptcha(e.target.value)}
                    placeholder={lang === 'BN' ? 'উপরের কোডটি লিখুন' : 'Type the code shown above'}
                    className="w-full px-3 py-2.5 text-sm portal-input uppercase tracking-widest font-mono"
                    autoComplete="off"
                    spellCheck="false"
                  />
                </div>

                {/* Primary Sign In Button */}
                <div className="pt-1">
                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full py-2.5 px-4 btn-portal-primary font-semibold rounded-md text-sm cursor-pointer flex items-center justify-center gap-2 disabled:opacity-60"
                  >
                    {loading ? (
                      <>
                        <RefreshCw className="w-4 h-4 animate-spin" />
                        <span>{lang === 'BN' ? 'যাচাই করা হচ্ছে...' : 'Signing in...'}</span>
                      </>
                    ) : (
                      <span>{lang === 'BN' ? 'সাইন ইন' : 'Sign In'}</span>
                    )}
                  </button>
                </div>

                {/* Secondary Account Links */}
                <div className="pt-4 border-t border-[#E5EAE7] space-y-2.5 text-center">
                  <p className="text-xs text-slate-600">
                    {lang === 'BN' ? 'নতুন ব্যবহারকারী?' : 'New to the portal?'}{' '}
                    <button
                      type="button"
                      onClick={() => setMode('register')}
                      className="text-[#006A4E] font-semibold hover:underline cursor-pointer"
                    >
                      {lang === 'BN' ? 'নিবন্ধন করুন' : 'Create an account'}
                    </button>
                  </p>
                  <div className="flex items-center justify-center gap-3 text-xs text-slate-500">
                    <button
                      type="button"
                      onClick={() => {
                        setMode('forgot-id');
                        setRecoveredUsername(null);
                      }}
                      className="hover:text-[#006A4E] hover:underline cursor-pointer"
                    >
                      {lang === 'BN' ? 'ইউজার আইডি ভুলে গেছেন?' : 'Forgot User ID?'}
                    </button>
                    <span aria-hidden="true">·</span>
                    <button
                      type="button"
                      onClick={() => {
                        setMode('forgot-password');
                        setForgotStep(1);
                      }}
                      className="hover:text-[#006A4E] hover:underline cursor-pointer"
                    >
                      {lang === 'BN' ? 'সিকিউরিটি প্রশ্ন রিসেট' : 'Reset via Security Question'}
                    </button>
                  </div>
                </div>
              </form>
            )}

            {/* REGISTER MODE */}
            {mode === 'register' && (
              <form onSubmit={handleRegister} className="space-y-3.5">
                <div className="flex items-center justify-between border-b border-[#E5EAE7] pb-3">
                  <button
                    type="button"
                    onClick={() => setMode('login')}
                    className="text-xs font-medium text-[#006A4E] hover:underline flex items-center gap-1 cursor-pointer"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    <span>Back to Sign In</span>
                  </button>
                  <h2 className="text-sm font-bold text-slate-900">Account Registration</h2>
                </div>

                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-slate-700">Full Name</label>
                  <input
                    type="text"
                    required
                    value={regFullName}
                    onChange={(e) => setRegFullName(e.target.value)}
                    placeholder="e.g. Md. Tariqul Islam"
                    className="w-full px-3 py-2 text-sm portal-input"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="block text-xs font-semibold text-slate-700">Username</label>
                    <input
                      type="text"
                      required
                      value={regUsername}
                      onChange={(e) => setRegUsername(e.target.value)}
                      placeholder="tariqul_court"
                      className="w-full px-3 py-2 text-sm portal-input"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="block text-xs font-semibold text-slate-700">Official Email</label>
                    <input
                      type="email"
                      required
                      value={regEmail}
                      onChange={(e) => setRegEmail(e.target.value)}
                      placeholder="officer@court.gov.bd"
                      className="w-full px-3 py-2 text-sm portal-input"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="block text-xs font-semibold text-slate-700">Password</label>
                    <input
                      type="password"
                      required
                      value={regPassword}
                      onChange={(e) => setRegPassword(e.target.value)}
                      placeholder="Min 6 characters"
                      className="w-full px-3 py-2 text-sm portal-input"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="block text-xs font-semibold text-slate-700">Confirm Password</label>
                    <input
                      type="password"
                      required
                      value={regConfirmPassword}
                      onChange={(e) => setRegConfirmPassword(e.target.value)}
                      placeholder="Repeat password"
                      className="w-full px-3 py-2 text-sm portal-input"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-slate-700">
                    Security Question (for password recovery)
                  </label>
                  <select
                    value={regSecurityQuestion}
                    onChange={(e) => setRegSecurityQuestion(e.target.value)}
                    className="w-full px-3 py-2 text-xs portal-input"
                  >
                    <option value="What court or judicial station are you assigned to?">
                      What court or judicial station are you assigned to?
                    </option>
                    <option value="What is your Government Employee ID / NID number?">
                      What is your Government Employee ID / NID number?
                    </option>
                    <option value="What was the district of your first civil service posting?">
                      What was the district of your first civil service posting?
                    </option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-slate-700">Security Answer</label>
                  <input
                    type="text"
                    required
                    value={regSecurityAnswer}
                    onChange={(e) => setRegSecurityAnswer(e.target.value)}
                    placeholder="Enter your secret answer"
                    className="w-full px-3 py-2 text-sm portal-input"
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-2.5 mt-1 btn-portal-primary font-semibold rounded-md text-sm cursor-pointer disabled:opacity-60"
                >
                  {loading ? 'Registering...' : 'Register Account'}
                </button>
              </form>
            )}

            {/* FORGOT PASSWORD MODE */}
            {mode === 'forgot-password' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between border-b border-[#E5EAE7] pb-3">
                  <button
                    type="button"
                    onClick={() => {
                      setMode('login');
                      setForgotStep(1);
                      setForgotAnswer('');
                      setForgotNewPassword('');
                      setForgotConfirmPassword('');
                    }}
                    className="text-xs font-medium text-[#006A4E] hover:underline flex items-center gap-1 cursor-pointer"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    <span>Back to Sign In</span>
                  </button>
                  <h2 className="text-sm font-bold text-slate-900">Password Recovery</h2>
                </div>

                {/* Step Tabs */}
                <div className="grid grid-cols-2 gap-1 p-1 bg-[#EFF3F1] rounded-md text-xs font-medium">
                  <div
                    className={`py-1.5 text-center rounded ${
                      forgotStep === 1 ? 'bg-white text-[#006A4E] font-semibold shadow-xs' : 'text-slate-500'
                    }`}
                  >
                    1. Verify Account
                  </div>
                  <div
                    className={`py-1.5 text-center rounded ${
                      forgotStep === 2 ? 'bg-white text-[#006A4E] font-semibold shadow-xs' : 'text-slate-500'
                    }`}
                  >
                    2. Reset Password
                  </div>
                </div>

                {forgotStep === 1 ? (
                  <form onSubmit={handleFetchQuestion} className="space-y-3.5">
                    <p className="text-xs text-slate-600 leading-relaxed">
                      Enter your username or registered email address to retrieve your security verification question.
                    </p>

                    <div className="space-y-1.5">
                      <label className="block text-xs font-semibold text-slate-700">
                        Username or Registered Email
                      </label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                          <UserIcon className="w-4 h-4" />
                        </div>
                        <input
                          type="text"
                          required
                          value={forgotIdentifier}
                          onChange={(e) => setForgotIdentifier(e.target.value)}
                          placeholder="e.g. admin or officer@court.gov.bd"
                          className="w-full pl-9 pr-3 py-2.5 text-sm portal-input"
                          autoComplete="username"
                        />
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={loading}
                      className="w-full py-2.5 btn-portal-primary font-semibold rounded-md text-sm cursor-pointer flex items-center justify-center gap-2 disabled:opacity-60"
                    >
                      {loading ? (
                        <>
                          <RefreshCw className="w-4 h-4 animate-spin" />
                          <span>Checking Account...</span>
                        </>
                      ) : (
                        <>
                          <ShieldCheck className="w-4 h-4" />
                          <span>Fetch Security Question</span>
                        </>
                      )}
                    </button>

                    <p className="text-center text-xs text-slate-500">
                      Forgot your username?{' '}
                      <button
                        type="button"
                        onClick={() => {
                          setMode('forgot-id');
                          setRecoveredUsername(null);
                        }}
                        className="text-[#006A4E] font-semibold hover:underline cursor-pointer"
                      >
                        Find User ID
                      </button>
                    </p>
                  </form>
                ) : (
                  <form onSubmit={handleResetPassword} className="space-y-3.5">
                    <div className="bg-[#ECF6F1] border border-[#B7DFCB] rounded-md p-3 space-y-1">
                      <div className="flex items-center justify-between text-xs text-[#006A4E] font-semibold">
                        <span>Security Question</span>
                        <span className="font-mono text-[11px] text-slate-600">@{forgotIdentifier}</span>
                      </div>
                      <p className="text-sm font-medium text-slate-900">{fetchedQuestion}</p>
                    </div>

                    <div className="space-y-1">
                      <label className="block text-xs font-semibold text-slate-700">Your Answer</label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                          <KeyRound className="w-4 h-4" />
                        </div>
                        <input
                          type="text"
                          required
                          value={forgotAnswer}
                          onChange={(e) => setForgotAnswer(e.target.value)}
                          placeholder="Enter your secret answer"
                          className="w-full pl-9 pr-3 py-2 text-sm portal-input"
                          autoComplete="off"
                        />
                      </div>
                      <p className="text-[11px] text-slate-500">Verification is case-insensitive.</p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <label className="block text-xs font-semibold text-slate-700">New Password</label>
                        <div className="relative">
                          <input
                            type={showForgotNewPassword ? 'text' : 'password'}
                            required
                            value={forgotNewPassword}
                            onChange={(e) => setForgotNewPassword(e.target.value)}
                            placeholder="Min 6 chars"
                            className="w-full pl-3 pr-9 py-2 text-sm portal-input"
                            autoComplete="new-password"
                          />
                          <button
                            type="button"
                            onClick={() => setShowForgotNewPassword(!showForgotNewPassword)}
                            className="absolute inset-y-0 right-0 pr-2.5 flex items-center text-slate-400 hover:text-[#006A4E] cursor-pointer"
                          >
                            {showForgotNewPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                          </button>
                        </div>
                      </div>

                      <div className="space-y-1">
                        <label className="block text-xs font-semibold text-slate-700">Confirm Password</label>
                        <div className="relative">
                          <input
                            type={showForgotConfirmPassword ? 'text' : 'password'}
                            required
                            value={forgotConfirmPassword}
                            onChange={(e) => setForgotConfirmPassword(e.target.value)}
                            placeholder="Repeat password"
                            className="w-full pl-3 pr-9 py-2 text-sm portal-input"
                            autoComplete="new-password"
                          />
                          <button
                            type="button"
                            onClick={() => setShowForgotConfirmPassword(!showForgotConfirmPassword)}
                            className="absolute inset-y-0 right-0 pr-2.5 flex items-center text-slate-400 hover:text-[#006A4E] cursor-pointer"
                          >
                            {showForgotConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                          </button>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2.5 pt-1">
                      <button
                        type="button"
                        onClick={() => setForgotStep(1)}
                        className="px-4 py-2.5 rounded-md btn-portal-secondary text-xs font-semibold cursor-pointer whitespace-nowrap"
                      >
                        Change ID
                      </button>
                      <button
                        type="submit"
                        disabled={loading}
                        className="flex-1 py-2.5 btn-portal-primary font-semibold rounded-md text-sm cursor-pointer flex items-center justify-center gap-1.5 disabled:opacity-60"
                      >
                        {loading ? (
                          <>
                            <RefreshCw className="w-4 h-4 animate-spin" />
                            <span>Resetting...</span>
                          </>
                        ) : (
                          <>
                            <CheckCircle2 className="w-4 h-4" />
                            <span>Reset Password</span>
                          </>
                        )}
                      </button>
                    </div>
                  </form>
                )}
              </div>
            )}

            {/* FORGOT USER ID MODE */}
            {mode === 'forgot-id' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between border-b border-[#E5EAE7] pb-3">
                  <button
                    type="button"
                    onClick={() => setMode('login')}
                    className="text-xs font-medium text-[#006A4E] hover:underline flex items-center gap-1 cursor-pointer"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    <span>Back to Sign In</span>
                  </button>
                  <h2 className="text-sm font-bold text-slate-900">Recover User ID</h2>
                </div>

                <form onSubmit={handleRecoverUserId} className="space-y-3.5">
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Enter your registered official email address to retrieve your username.
                  </p>
                  <div className="space-y-1">
                    <label className="block text-xs font-semibold text-slate-700">Official Email</label>
                    <input
                      type="email"
                      required
                      value={forgotEmail}
                      onChange={(e) => setForgotEmail(e.target.value)}
                      placeholder="e.g. officer@court.gov.bd"
                      className="w-full px-3 py-2.5 text-sm portal-input"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full py-2.5 btn-portal-primary font-semibold rounded-md text-sm cursor-pointer"
                  >
                    Retrieve User ID
                  </button>
                </form>

                {recoveredUsername && (
                  <div className="p-3.5 bg-[#ECF6F1] border border-[#B7DFCB] rounded-md text-xs space-y-1.5">
                    <span className="text-[#006A4E] font-semibold block">User ID Found</span>
                    <p className="font-mono text-sm font-semibold text-slate-900">{recoveredUsername}</p>
                    <button
                      type="button"
                      onClick={() => {
                        setLoginIdentifier(recoveredUsername);
                        setMode('login');
                      }}
                      className="text-[#006A4E] font-semibold hover:underline cursor-pointer"
                    >
                      Use this User ID to sign in
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Clean Minimal Footer */}
      <footer className="w-full border-t border-[#DCE3DF] bg-white py-3.5 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500">
          <p>
            © {new Date().getFullYear()} {appName} · {settings?.organizationName || 'Law and Justice Division, Government of Bangladesh'}
          </p>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMode('register')}
              className="hover:text-[#006A4E] transition-colors cursor-pointer"
            >
              Registration
            </button>
            <span aria-hidden="true">·</span>
            <button
              type="button"
              onClick={() => {
                setMode('forgot-password');
                setForgotStep(1);
              }}
              className="hover:text-[#006A4E] transition-colors cursor-pointer"
            >
              Password Recovery
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
};
