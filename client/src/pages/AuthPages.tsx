import React, { useState } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Compass, Lock, Mail, User as UserIcon } from 'lucide-react';
import { SEO } from '../components/SEO';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import { api, getErrorMessage } from '../services/api';

const loginSchema = z.object({
  email: z.string().email('Valid email is required'),
  password: z.string().min(1, 'Password is required'),
});

const registerSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Valid email is required'),
  phone: z.string().optional(),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .regex(/[A-Z]/, 'Include at least one uppercase letter')
    .regex(/[0-9]/, 'Include at least one number'),
});

export const LoginPage: React.FC = () => {
  const { login } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: string })?.from;

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<z.infer<typeof loginSchema>>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (values: z.infer<typeof loginSchema>) => {
    try {
      const loggedUser = await login(values.email, values.password);
      showToast(`Welcome back, ${loggedUser.name}!`, 'success');
      if (from) {
        navigate(from, { replace: true });
      } else if (['super_admin', 'admin', 'travel_manager'].includes(loggedUser.role)) {
        navigate('/admin', { replace: true });
      } else {
        navigate('/dashboard', { replace: true });
      }
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  };

  const fillDemo = (email: string) => {
    setValue('email', email);
    setValue('password', 'Password@123');
  };

  return (
    <div className="mx-auto flex min-h-[75vh] max-w-md items-center px-4 py-12">
      <SEO title="Sign In" />
      <div className="card-surface w-full p-8">
        <div className="text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-ocean text-sand">
            <Compass className="h-6 w-6" />
          </div>
          <h1 className="mt-4 text-2xl font-bold text-navy">Welcome Back</h1>
          <p className="mt-1 text-sm text-slate-text">
            Sign in to manage your bookings and travel profile
          </p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="mt-7 space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase text-navy">
              Email Address
            </label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-text" />
              <input
                type="email"
                {...register('email')}
                className="input-field pl-10"
                placeholder="you@example.com"
              />
            </div>
            {errors.email && <p className="mt-1 text-xs text-red-600">{errors.email.message}</p>}
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label className="text-xs font-semibold uppercase text-navy">Password</label>
              <Link to="/forgot-password" className="text-xs font-medium text-ocean hover:underline">
                Forgot password?
              </Link>
            </div>
            <div className="relative">
              <Lock className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-text" />
              <input
                type="password"
                {...register('password')}
                className="input-field pl-10"
                placeholder="••••••••"
              />
            </div>
            {errors.password && (
              <p className="mt-1 text-xs text-red-600">{errors.password.message}</p>
            )}
          </div>

          <button type="submit" disabled={isSubmitting} className="btn-primary w-full py-3">
            {isSubmitting ? 'Signing In...' : 'Sign In'}
          </button>
        </form>

        {/* Quick Demo Access */}
        <div className="mt-6 rounded-xl border border-borderLight bg-ivory p-4 text-xs">
          <p className="font-semibold text-navy">Demo Accounts (Password@123):</p>
          <div className="mt-2 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => fillDemo('elena@example.com')}
              className="rounded-md border border-borderLight bg-white px-2.5 py-1 font-medium text-navy hover:border-ocean"
            >
              Customer
            </button>
            <button
              type="button"
              onClick={() => fillDemo('manager@aureliavoyages.com')}
              className="rounded-md border border-borderLight bg-white px-2.5 py-1 font-medium text-navy hover:border-ocean"
            >
              Travel Manager
            </button>
            <button
              type="button"
              onClick={() => fillDemo('admin@aureliavoyages.com')}
              className="rounded-md border border-borderLight bg-white px-2.5 py-1 font-medium text-ocean hover:border-ocean"
            >
              Admin
            </button>
          </div>
        </div>

        <p className="mt-6 text-center text-sm text-slate-text">
          New to Aurelia Voyages?{' '}
          <Link to="/register" className="font-semibold text-ocean hover:underline">
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
};

export const RegisterPage: React.FC = () => {
  const { register: registerUser } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<z.infer<typeof registerSchema>>({
    resolver: zodResolver(registerSchema),
  });

  const onSubmit = async (values: z.infer<typeof registerSchema>) => {
    try {
      await registerUser(values);
      showToast('Account created successfully!', 'success');
      navigate('/dashboard');
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  };

  return (
    <div className="mx-auto flex min-h-[75vh] max-w-md items-center px-4 py-12">
      <SEO title="Create Account" />
      <div className="card-surface w-full p-8">
        <div className="text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-ocean text-sand">
            <UserIcon className="h-6 w-6" />
          </div>
          <h1 className="mt-4 text-2xl font-bold text-navy">Create Your Account</h1>
          <p className="mt-1 text-sm text-slate-text">
            Track bookings, download confirmations, and save preferences
          </p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="mt-7 space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase text-navy">
              Full Name *
            </label>
            <input {...register('name')} className="input-field" placeholder="Elena Rostova" />
            {errors.name && <p className="mt-1 text-xs text-red-600">{errors.name.message}</p>}
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase text-navy">
              Email Address *
            </label>
            <input
              type="email"
              {...register('email')}
              className="input-field"
              placeholder="you@example.com"
            />
            {errors.email && <p className="mt-1 text-xs text-red-600">{errors.email.message}</p>}
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase text-navy">
              Phone Number
            </label>
            <input {...register('phone')} className="input-field" placeholder="98132 63928" />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase text-navy">
              Password *
            </label>
            <input
              type="password"
              {...register('password')}
              className="input-field"
              placeholder="Min 8 chars, 1 uppercase, 1 number"
            />
            {errors.password && (
              <p className="mt-1 text-xs text-red-600">{errors.password.message}</p>
            )}
          </div>

          <button type="submit" disabled={isSubmitting} className="btn-primary w-full py-3">
            {isSubmitting ? 'Creating Account...' : 'Create Account'}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-text">
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-ocean hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
};

export const ForgotPasswordPage: React.FC = () => {
  const { showToast } = useToast();
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [devToken, setDevToken] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await api.post('/auth/forgot-password', { email });
      showToast(res.data.message, 'success');
      if (res.data.data?.devResetToken) {
        setDevToken(res.data.data.devResetToken);
      }
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto flex min-h-[70vh] max-w-md items-center px-4 py-12">
      <SEO title="Forgot Password" />
      <div className="card-surface w-full p-8">
        <h1 className="text-2xl font-bold text-navy">Reset Your Password</h1>
        <p className="mt-1.5 text-sm text-slate-text">
          Enter your email address and we will send password reset instructions.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="input-field"
          />
          <button type="submit" disabled={loading} className="btn-primary w-full py-3">
            {loading ? 'Sending...' : 'Send Reset Link'}
          </button>
        </form>

        {devToken && (
          <div className="mt-5 rounded-xl border border-teal/30 bg-ivory p-4 text-xs text-navy">
            <p className="font-semibold">Development Mode Reset Link:</p>
            <Link
              to={`/reset-password?token=${devToken}`}
              className="mt-1 inline-block font-semibold text-ocean underline"
            >
              Click here to reset password now
            </Link>
          </div>
        )}
      </div>
    </div>
  );
};

export const ResetPasswordPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const token = searchParams.get('token') || '';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await api.post('/auth/reset-password', { token, password });
      showToast(res.data.message, 'success');
      navigate('/login');
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto flex min-h-[70vh] max-w-md items-center px-4 py-12">
      <SEO title="Set New Password" />
      <div className="card-surface w-full p-8">
        <h1 className="text-2xl font-bold text-navy">Set a New Password</h1>
        <p className="mt-1.5 text-sm text-slate-text">
          Choose a strong password (min 8 chars, 1 uppercase, 1 number).
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="New password"
            className="input-field"
          />
          <button type="submit" disabled={loading} className="btn-primary w-full py-3">
            {loading ? 'Resetting...' : 'Update Password'}
          </button>
        </form>
      </div>
    </div>
  );
};
