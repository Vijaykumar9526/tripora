import React, { useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { Navigate, useLocation } from 'react-router-dom';
import { z } from 'zod';
import { Button } from '../components/ui/Button';
import { Icon } from '../components/ui/Icon';
import { useToast } from '../components/ui/Toast';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';

const signInSchema = z.object({
  email: z.string().trim().email('Enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

const signUpSchema = signInSchema.extend({
  fullName: z.string().trim().min(2, 'Enter your full name').max(60, 'Max 60 characters'),
  homeCity: z.string().trim().min(2, 'Enter your home city'),
});

type SignInValues = z.infer<typeof signInSchema>;
type SignUpValues = z.infer<typeof signUpSchema>;

export const LoginPage: React.FC = () => {
  const { user, configured, loading } = useAuth();
  const { showToast } = useToast();
  const location = useLocation();
  const fromPath = (location.state as { from?: string } | null)?.from ?? '/dashboard';

  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [forgotMode, setForgotMode] = useState(false);
  const [resetEmail, setResetEmail] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);

  const signInForm = useForm<SignInValues>({
    resolver: zodResolver(signInSchema),
    defaultValues: { email: '', password: '' },
  });

  const signUpForm = useForm<SignUpValues>({
    resolver: zodResolver(signUpSchema),
    defaultValues: { fullName: '', homeCity: '', email: '', password: '' },
  });

  if (!loading && user) {
    return <Navigate to={fromPath} replace />;
  }

  const handleSignIn = async (values: SignInValues) => {
    setAuthError(null);
    if (!supabase) {
      setAuthError('Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to .env.');
      return;
    }
    setSubmitting(true);
    const { error } = await supabase.auth.signInWithPassword({
      email: values.email,
      password: values.password,
    });
    setSubmitting(false);

    if (error) {
      setAuthError(error.message);
      return;
    }
    showToast('Signed in to Tripora', 'success');
  };

  const handleSignUp = async (values: SignUpValues) => {
    setAuthError(null);
    if (!supabase) {
      setAuthError('Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to .env.');
      return;
    }
    setSubmitting(true);
    const { data, error } = await supabase.auth.signUp({
      email: values.email,
      password: values.password,
      options: {
        data: {
          full_name: values.fullName,
          home_city: values.homeCity,
        },
      },
    });
    setSubmitting(false);

    if (error) {
      setAuthError(error.message);
      return;
    }

    if (data.session) {
      showToast('Account created and profile initialized', 'success');
    } else {
      showToast('Check your email to confirm your account, then sign in.', 'info');
      setMode('signin');
    }
  };

  const handleGoogleSignIn = async () => {
    setAuthError(null);
    if (!supabase) {
      setAuthError('Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to .env.');
      return;
    }
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${window.location.origin}/dashboard`,
      },
    });
    if (error) {
      setAuthError(error.message);
    }
  };

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    if (!supabase) {
      setAuthError('Supabase is not configured.');
      return;
    }
    if (!resetEmail.trim()) {
      setAuthError('Enter your email address to reset your password.');
      return;
    }
    setSubmitting(true);
    const { error } = await supabase.auth.resetPasswordForEmail(resetEmail.trim(), {
      redirectTo: `${window.location.origin}/login`,
    });
    setSubmitting(false);
    if (error) {
      setAuthError(error.message);
      return;
    }
    showToast('Password reset link sent if an account exists for that email.', 'success');
    setForgotMode(false);
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-mint-glow px-4 py-8">
      <div className="grid w-full max-w-[920px] overflow-hidden rounded-card border border-surface-border bg-white shadow-elevated md:grid-cols-2">
        {/* Left Scenic Panel */}
        <div className="relative hidden min-h-[540px] flex-col justify-end overflow-hidden bg-brand-dark md:flex">
          <img
            src="/images/destinations/login-nilgiris.jpg"
            alt="Nilgiri tea hills in Tamil Nadu"
            className="absolute inset-0 h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-black/10" />
          <div className="relative z-10 p-8 text-white">
            <span className="inline-flex items-center gap-1.5 rounded-chip bg-white/15 px-3 py-1 text-xs font-semibold backdrop-blur-sm">
              <Icon name="explore" size={14} />
              Tamil Nadu Travel Planner
            </span>
            <h2 className="mt-3 font-heading text-4xl font-extrabold leading-tight tracking-tight">
              Plan Smarter,
              <br />
              Wander Freely.
            </h2>
            <p className="mt-2 max-w-xs text-sm text-white/85">
              Compare hill stations, heritage coasts, and temple trails from Salem with clear per-person budgets.
            </p>
          </div>
        </div>

        {/* Right Auth Panel */}
        <div className="flex flex-col justify-center p-6 sm:p-8 lg:p-10">
          <div className="flex items-center justify-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-control bg-brand-gradient text-white shadow-sm">
              <Icon name="flight_takeoff" size={20} />
            </div>
            <span className="font-heading text-2xl font-extrabold tracking-tight text-brand-dark">
              Tripora
            </span>
          </div>

          {!configured && (
            <div
              role="alert"
              className="mt-5 rounded-control border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs text-amber-900"
            >
              <strong>Supabase not configured:</strong> Add <code>VITE_SUPABASE_URL</code> and{' '}
              <code>VITE_SUPABASE_ANON_KEY</code> to <code>tripora/.env</code> to enable authentication.
            </div>
          )}

          {/* Segmented Tabs */}
          <div
            role="tablist"
            aria-label="Authentication mode"
            className="mt-6 grid grid-cols-2 rounded-control bg-surface-neutral p-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'signin'}
              onClick={() => {
                setMode('signin');
                setForgotMode(false);
                setAuthError(null);
              }}
              className={`rounded-[8px] py-2 text-xs font-bold transition-all ${
                mode === 'signin'
                  ? 'bg-white text-ink shadow-sm'
                  : 'text-ink-muted hover:text-ink'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'signup'}
              onClick={() => {
                setMode('signup');
                setForgotMode(false);
                setAuthError(null);
              }}
              className={`rounded-[8px] py-2 text-xs font-bold transition-all ${
                mode === 'signup'
                  ? 'bg-white text-ink shadow-sm'
                  : 'text-ink-muted hover:text-ink'
              }`}
            >
              Create Account
            </button>
          </div>

          <h1 className="mt-6 font-heading text-xl font-bold text-ink">
            {forgotMode
              ? 'Reset your password'
              : mode === 'signin'
                ? 'Welcome back'
                : 'Create your account'}
          </h1>

          {authError && (
            <div
              role="alert"
              className="mt-3 rounded-control border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-800"
            >
              {authError}
            </div>
          )}

          {forgotMode ? (
            <form onSubmit={handleForgotPassword} className="mt-4 space-y-4">
              <div>
                <label htmlFor="reset-email" className="block text-xs font-semibold text-ink">
                  Email
                </label>
                <div className="relative mt-1.5">
                  <Icon
                    name="mail"
                    size={18}
                    className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-muted"
                  />
                  <input
                    id="reset-email"
                    type="email"
                    value={resetEmail}
                    onChange={(e) => setResetEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="h-11 w-full rounded-control border border-surface-border pl-10 pr-3 text-sm text-ink placeholder:text-ink-subtle focus:border-brand-emerald"
                  />
                </div>
              </div>
              <Button type="submit" fullWidth size="lg" loading={submitting}>
                Send Reset Link
              </Button>
              <button
                type="button"
                onClick={() => {
                  setForgotMode(false);
                  setAuthError(null);
                }}
                className="w-full text-center text-xs font-semibold text-brand-deep hover:underline"
              >
                Back to Sign In
              </button>
            </form>
          ) : mode === 'signin' ? (
            <form onSubmit={signInForm.handleSubmit(handleSignIn)} className="mt-4 space-y-4" noValidate>
              <div>
                <label htmlFor="signin-email" className="block text-xs font-semibold text-ink">
                  Email
                </label>
                <div className="relative mt-1.5">
                  <Icon
                    name="mail"
                    size={18}
                    className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-muted"
                  />
                  <input
                    id="signin-email"
                    type="email"
                    autoComplete="email"
                    placeholder="Enter your email"
                    {...signInForm.register('email')}
                    className="h-11 w-full rounded-control border border-surface-border pl-10 pr-3 text-sm text-ink placeholder:text-ink-subtle focus:border-brand-emerald"
                  />
                </div>
                {signInForm.formState.errors.email && (
                  <p className="mt-1 text-xs text-red-700">
                    {signInForm.formState.errors.email.message}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="signin-password" className="block text-xs font-semibold text-ink">
                  Password
                </label>
                <div className="relative mt-1.5">
                  <Icon
                    name="lock"
                    size={18}
                    className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-muted"
                  />
                  <input
                    id="signin-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    placeholder="Enter your password"
                    {...signInForm.register('password')}
                    className="h-11 w-full rounded-control border border-surface-border pl-10 pr-10 text-sm text-ink placeholder:text-ink-subtle focus:border-brand-emerald"
                  />
                  <button
                    type="button"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-ink-muted hover:text-ink"
                  >
                    <Icon name={showPassword ? 'visibility_off' : 'visibility'} size={18} />
                  </button>
                </div>
                {signInForm.formState.errors.password && (
                  <p className="mt-1 text-xs text-red-700">
                    {signInForm.formState.errors.password.message}
                  </p>
                )}
              </div>

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => {
                    setForgotMode(true);
                    setAuthError(null);
                  }}
                  className="text-xs font-semibold text-brand-deep hover:underline"
                >
                  Forgot Password?
                </button>
              </div>

              <Button
                type="submit"
                fullWidth
                size="lg"
                loading={submitting}
                rightIcon="arrow_forward"
              >
                Sign In to Travel Assistant
              </Button>
            </form>
          ) : (
            <form onSubmit={signUpForm.handleSubmit(handleSignUp)} className="mt-4 space-y-3.5" noValidate>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label htmlFor="signup-name" className="block text-xs font-semibold text-ink">
                    Full Name
                  </label>
                  <input
                    id="signup-name"
                    type="text"
                    autoComplete="name"
                    placeholder="Your name"
                    {...signUpForm.register('fullName')}
                    className="mt-1 h-10 w-full rounded-control border border-surface-border px-3 text-sm text-ink placeholder:text-ink-subtle focus:border-brand-emerald"
                  />
                  {signUpForm.formState.errors.fullName && (
                    <p className="mt-1 text-xs text-red-700">
                      {signUpForm.formState.errors.fullName.message}
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor="signup-city" className="block text-xs font-semibold text-ink">
                    Home City
                  </label>
                  <input
                    id="signup-city"
                    type="text"
                    placeholder="Salem"
                    {...signUpForm.register('homeCity')}
                    className="mt-1 h-10 w-full rounded-control border border-surface-border px-3 text-sm text-ink placeholder:text-ink-subtle focus:border-brand-emerald"
                  />
                  {signUpForm.formState.errors.homeCity && (
                    <p className="mt-1 text-xs text-red-700">
                      {signUpForm.formState.errors.homeCity.message}
                    </p>
                  )}
                </div>
              </div>

              <div>
                <label htmlFor="signup-email" className="block text-xs font-semibold text-ink">
                  Email
                </label>
                <div className="relative mt-1">
                  <Icon
                    name="mail"
                    size={18}
                    className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-muted"
                  />
                  <input
                    id="signup-email"
                    type="email"
                    autoComplete="email"
                    placeholder="Enter your email"
                    {...signUpForm.register('email')}
                    className="h-10 w-full rounded-control border border-surface-border pl-10 pr-3 text-sm text-ink placeholder:text-ink-subtle focus:border-brand-emerald"
                  />
                </div>
                {signUpForm.formState.errors.email && (
                  <p className="mt-1 text-xs text-red-700">
                    {signUpForm.formState.errors.email.message}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="signup-password" className="block text-xs font-semibold text-ink">
                  Password
                </label>
                <div className="relative mt-1">
                  <Icon
                    name="lock"
                    size={18}
                    className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-muted"
                  />
                  <input
                    id="signup-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    placeholder="At least 6 characters"
                    {...signUpForm.register('password')}
                    className="h-10 w-full rounded-control border border-surface-border pl-10 pr-10 text-sm text-ink placeholder:text-ink-subtle focus:border-brand-emerald"
                  />
                  <button
                    type="button"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-ink-muted hover:text-ink"
                  >
                    <Icon name={showPassword ? 'visibility_off' : 'visibility'} size={18} />
                  </button>
                </div>
                {signUpForm.formState.errors.password && (
                  <p className="mt-1 text-xs text-red-700">
                    {signUpForm.formState.errors.password.message}
                  </p>
                )}
              </div>

              <Button
                type="submit"
                fullWidth
                size="lg"
                loading={submitting}
                rightIcon="arrow_forward"
              >
                Create Tripora Account
              </Button>
            </form>
          )}

          {!forgotMode && (
            <>
              <div className="my-5 flex items-center gap-3">
                <div className="h-px flex-1 bg-surface-border" />
                <span className="text-[10px] font-bold uppercase tracking-wider text-ink-subtle">
                  Or continue with
                </span>
                <div className="h-px flex-1 bg-surface-border" />
              </div>

              <Button
                variant="outline"
                fullWidth
                size="lg"
                onClick={handleGoogleSignIn}
                className="font-semibold"
              >
                <span className="inline-flex items-center gap-2">
                  <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
                    <path
                      fill="#4285F4"
                      d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z"
                    />
                    <path
                      fill="#34A853"
                      d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14z"
                    />
                    <path
                      fill="#EA4335"
                      d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96z"
                    />
                  </svg>
                  Continue with Google
                </span>
              </Button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
