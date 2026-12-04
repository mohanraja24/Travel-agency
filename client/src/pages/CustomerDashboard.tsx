import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Bell,
  Calendar,
  CreditCard,
  Download,
  Lock,
  Plane,
  User as UserIcon,
  XCircle,
  CheckCheck,
} from 'lucide-react';
import { EmptyState } from '../components/EmptyState';
import { SEO } from '../components/SEO';
import { StatusBadge } from '../components/StatusBadge';
import { TableSkeleton } from '../components/Skeletons';
import { useAuth } from '../contexts/AuthContext';
import { useSettings } from '../contexts/SettingsContext';
import { useToast } from '../contexts/ToastContext';
import { api, getErrorMessage } from '../services/api';
import { Booking, NotificationItem, PaymentRecord } from '../types';
import { formatCurrency, formatDate, resolveImageUrl } from '../utils/format';

type Tab = 'bookings' | 'payments' | 'notifications' | 'profile' | 'security';

export const CustomerDashboard: React.FC = () => {
  const { user, setUser } = useAuth();
  const { settings } = useSettings();
  const { showToast } = useToast();

  const [tab, setTab] = useState<Tab>('bookings');
  const [bookingFilter, setBookingFilter] = useState<'all' | 'upcoming' | 'completed'>('all');
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [payments, setPayments] = useState<PaymentRecord[]>([]);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);

  const [profileForm, setProfileForm] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    city: user?.address?.city || '',
    country: user?.address?.country || '',
    travelStyle: user?.preferences?.travelStyle || '',
  });
  const [savingProfile, setSavingProfile] = useState(false);

  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
  });
  const [savingPassword, setSavingPassword] = useState(false);

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    try {
      const [bookRes, payRes, notifRes] = await Promise.all([
        api.get('/bookings/my-bookings'),
        api.get('/payments/my-payments'),
        api.get('/notifications'),
      ]);
      setBookings(bookRes.data.data || []);
      setPayments(payRes.data.data || []);
      setNotifications(notifRes.data.data?.notifications || []);
      setUnreadCount(notifRes.data.data?.unreadCount || 0);
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const now = new Date();
  const upcomingCount = bookings.filter(
    (b) => ['pending', 'confirmed'].includes(b.bookingStatus) && new Date(b.travelDate) >= now
  ).length;
  const completedCount = bookings.filter((b) => b.bookingStatus === 'completed').length;

  const filteredBookings = bookings.filter((b) => {
    if (bookingFilter === 'upcoming') {
      return ['pending', 'confirmed'].includes(b.bookingStatus) && new Date(b.travelDate) >= now;
    }
    if (bookingFilter === 'completed') {
      return b.bookingStatus === 'completed';
    }
    return true;
  });

  const handleDownloadPdf = async (booking: Booking) => {
    try {
      const res = await api.get(`/bookings/${booking._id}/confirmation-pdf`, {
        responseType: 'blob',
      });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `Booking-${booking.bookingRef}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  };

  const handleCancelBooking = async (booking: Booking) => {
    const reason = window.prompt(
      `Enter a reason to cancel booking ${booking.bookingRef}:`,
      'Change of travel schedule'
    );
    if (reason === null) return;
    try {
      await api.post(`/bookings/${booking._id}/cancel`, { reason });
      showToast('Booking cancellation processed.', 'success');
      loadDashboard();
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  };

  const handleMarkRead = async (id: string) => {
    try {
      await api.patch(`/notifications/${id}/read`);
      setNotifications((prev) => prev.map((n) => (n._id === id ? { ...n, isRead: true } : n)));
      setUnreadCount((c) => Math.max(0, c - 1));
    } catch {
      // ignore
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await api.patch('/notifications/read-all');
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
      setUnreadCount(0);
    } catch {
      // ignore
    }
  };

  const handleProfileSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      const res = await api.put('/auth/profile', {
        name: profileForm.name,
        phone: profileForm.phone,
        address: { city: profileForm.city, country: profileForm.country },
        preferences: { travelStyle: profileForm.travelStyle },
      });
      setUser(res.data.data.user);
      showToast('Profile updated successfully.', 'success');
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    } finally {
      setSavingProfile(false);
    }
  };

  const handlePasswordSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingPassword(true);
    try {
      await api.put('/auth/change-password', passwordForm);
      showToast('Password updated successfully.', 'success');
      setPasswordForm({ currentPassword: '', newPassword: '' });
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    } finally {
      setSavingPassword(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <SEO title="My Travel Dashboard" />

      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <span className="text-xs font-semibold uppercase tracking-widest text-teal">
            Traveler Portal
          </span>
          <h1 className="mt-1 text-3xl font-bold text-navy">Welcome, {user?.name}</h1>
          <p className="text-sm text-slate-text">{user?.email}</p>
        </div>
        <Link to="/packages" className="btn-primary self-start">
          <Plane className="h-4 w-4" /> Book Another Journey
        </Link>
      </div>

      {/* Summary KPIs */}
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="card-surface p-5">
          <span className="text-xs font-medium text-slate-text">Total Bookings</span>
          <p className="mt-1 font-serif text-3xl font-bold text-ocean">{bookings.length}</p>
        </div>
        <div className="card-surface p-5">
          <span className="text-xs font-medium text-slate-text">Upcoming Trips</span>
          <p className="mt-1 font-serif text-3xl font-bold text-teal">{upcomingCount}</p>
        </div>
        <div className="card-surface p-5">
          <span className="text-xs font-medium text-slate-text">Completed Journeys</span>
          <p className="mt-1 font-serif text-3xl font-bold text-navy">{completedCount}</p>
        </div>
        <div className="card-surface p-5">
          <span className="text-xs font-medium text-slate-text">Unread Alerts</span>
          <p className="mt-1 font-serif text-3xl font-bold text-sand-dark">{unreadCount}</p>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="mt-8 flex flex-wrap gap-2 border-b border-borderLight pb-3">
        {[
          { id: 'bookings', label: 'My Bookings', icon: Calendar },
          { id: 'payments', label: 'Payment History', icon: CreditCard },
          {
            id: 'notifications',
            label: `Notifications ${unreadCount > 0 ? `(${unreadCount})` : ''}`,
            icon: Bell,
          },
          { id: 'profile', label: 'Profile', icon: UserIcon },
          { id: 'security', label: 'Password', icon: Lock },
        ].map((item) => (
          <button
            key={item.id}
            onClick={() => setTab(item.id as Tab)}
            className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition ${
              tab === item.id
                ? 'bg-ocean text-white'
                : 'bg-white text-navy hover:bg-borderLight/50'
            }`}
          >
            <item.icon className="h-4 w-4" />
            {item.label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <div className="mt-6">
        {tab === 'bookings' && (
          <div>
            <div className="mb-4 flex gap-2">
              {(['all', 'upcoming', 'completed'] as const).map((f) => (
                <button
                  key={f}
                  onClick={() => setBookingFilter(f)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-semibold capitalize transition ${
                    bookingFilter === f
                      ? 'bg-teal text-white'
                      : 'border border-borderLight bg-white text-navy'
                  }`}
                >
                  {f} Trips
                </button>
              ))}
            </div>

            {loading ? (
              <div className="card-surface">
                <TableSkeleton />
              </div>
            ) : filteredBookings.length === 0 ? (
              <EmptyState
                title="No bookings found"
                description="Explore our curated domestic and international tours to plan your next trip."
                action={
                  <Link to="/packages" className="btn-primary">
                    Explore Tour Packages
                  </Link>
                }
              />
            ) : (
              <div className="space-y-4">
                {filteredBookings.map((booking) => (
                  <div
                    key={booking._id}
                    className="card-surface flex flex-col justify-between gap-5 p-5 sm:flex-row sm:items-center"
                  >
                    <div className="flex items-start gap-4">
                      <img
                        src={resolveImageUrl(booking.package?.coverImage)}
                        alt={booking.package?.title || 'Package'}
                        className="h-24 w-28 shrink-0 rounded-xl object-cover"
                      />
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono text-xs font-semibold text-ocean">
                            {booking.bookingRef}
                          </span>
                          <StatusBadge status={booking.bookingStatus} />
                          <StatusBadge status={booking.paymentStatus} />
                        </div>
                        <Link
                          to={`/packages/${booking.package?.slug || ''}`}
                          className="mt-1 block font-serif text-lg font-bold text-navy hover:text-ocean"
                        >
                          {booking.package?.title || 'Tour Package'}
                        </Link>
                        <p className="mt-1 text-xs text-slate-text">
                          Departure: <strong>{formatDate(booking.travelDate)}</strong> •{' '}
                          {booking.adults} Adult(s), {booking.children} Child(ren) • {booking.rooms}{' '}
                          Room(s)
                        </p>
                        <p className="mt-1 text-sm font-semibold text-ocean">
                          Total: {formatCurrency(booking.totalAmount, settings.currency)} • Paid:{' '}
                          {formatCurrency(booking.amountPaid, settings.currency)}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-2 sm:flex-col sm:items-end">
                      <button
                        onClick={() => handleDownloadPdf(booking)}
                        className="btn-outline px-3.5 py-2 text-xs"
                      >
                        <Download className="h-3.5 w-3.5" /> Confirmation PDF
                      </button>
                      {['pending', 'confirmed'].includes(booking.bookingStatus) && (
                        <button
                          onClick={() => handleCancelBooking(booking)}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 px-3.5 py-2 text-xs font-semibold text-red-600 hover:bg-red-50"
                        >
                          <XCircle className="h-3.5 w-3.5" /> Request Cancellation
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {tab === 'payments' && (
          <div className="card-surface overflow-hidden">
            {payments.length === 0 ? (
              <EmptyState
                title="No payment transactions yet"
                description="Verified advance or full payments for your bookings will appear here."
              />
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-borderLight bg-ivory text-xs uppercase text-slate-text">
                    <tr>
                      <th className="px-5 py-3.5">Booking Ref</th>
                      <th className="px-5 py-3.5">Package</th>
                      <th className="px-5 py-3.5">Gateway / Ref</th>
                      <th className="px-5 py-3.5">Amount</th>
                      <th className="px-5 py-3.5">Status</th>
                      <th className="px-5 py-3.5">Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-borderLight">
                    {payments.map((p) => (
                      <tr key={p._id}>
                        <td className="px-5 py-4 font-mono text-xs font-semibold text-ocean">
                          {p.booking?.bookingRef || '—'}
                        </td>
                        <td className="px-5 py-4 font-medium text-navy">
                          {p.booking?.package?.title || '—'}
                        </td>
                        <td className="px-5 py-4 text-xs text-slate-text capitalize">
                          {p.gateway} ({p.gatewayPaymentId || 'pending'})
                        </td>
                        <td className="px-5 py-4 font-semibold text-navy">
                          {formatCurrency(p.amount, p.currency)}
                        </td>
                        <td className="px-5 py-4">
                          <StatusBadge status={p.status} />
                        </td>
                        <td className="px-5 py-4 text-xs text-slate-text">
                          {formatDate(p.paidAt || p.createdAt)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {tab === 'notifications' && (
          <div className="card-surface p-6">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-display text-lg font-semibold text-navy">Notifications</h2>
              {unreadCount > 0 && (
                <button
                  onClick={handleMarkAllRead}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-ocean hover:underline"
                >
                  <CheckCheck className="h-4 w-4" /> Mark all as read
                </button>
              )}
            </div>
            {notifications.length === 0 ? (
              <p className="text-sm text-slate-text">No notifications yet.</p>
            ) : (
              <div className="space-y-3">
                {notifications.map((n) => (
                  <div
                    key={n._id}
                    onClick={() => !n.isRead && handleMarkRead(n._id)}
                    className={`cursor-pointer rounded-xl border p-4 transition ${
                      n.isRead
                        ? 'border-borderLight bg-white'
                        : 'border-teal/35 bg-ivory'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-semibold text-navy">{n.title}</p>
                      <span className="text-xs text-slate-text">{formatDate(n.createdAt)}</span>
                    </div>
                    <p className="mt-1 text-xs text-slate-text">{n.message}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {tab === 'profile' && (
          <form onSubmit={handleProfileSave} className="card-surface max-w-2xl space-y-5 p-7">
            <h2 className="text-xl font-bold text-navy">Personal Information</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase text-navy">
                  Full Name
                </label>
                <input
                  value={profileForm.name}
                  onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                  className="input-field"
                  required
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase text-navy">
                  Phone Number
                </label>
                <input
                  value={profileForm.phone}
                  onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                  className="input-field"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase text-navy">City</label>
                <input
                  value={profileForm.city}
                  onChange={(e) => setProfileForm({ ...profileForm, city: e.target.value })}
                  className="input-field"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase text-navy">
                  Country
                </label>
                <input
                  value={profileForm.country}
                  onChange={(e) => setProfileForm({ ...profileForm, country: e.target.value })}
                  className="input-field"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold uppercase text-navy">
                  Preferred Travel Style
                </label>
                <input
                  value={profileForm.travelStyle}
                  onChange={(e) => setProfileForm({ ...profileForm, travelStyle: e.target.value })}
                  className="input-field"
                  placeholder="e.g. Cultural Luxury, Coastal Villas, Adventure"
                />
              </div>
            </div>
            <button type="submit" disabled={savingProfile} className="btn-primary">
              {savingProfile ? 'Saving...' : 'Save Profile Changes'}
            </button>
          </form>
        )}

        {tab === 'security' && (
          <form onSubmit={handlePasswordSave} className="card-surface max-w-lg space-y-5 p-7">
            <h2 className="text-xl font-bold text-navy">Update Password</h2>
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase text-navy">
                Current Password
              </label>
              <input
                type="password"
                required
                value={passwordForm.currentPassword}
                onChange={(e) =>
                  setPasswordForm({ ...passwordForm, currentPassword: e.target.value })
                }
                className="input-field"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase text-navy">
                New Password
              </label>
              <input
                type="password"
                required
                value={passwordForm.newPassword}
                onChange={(e) =>
                  setPasswordForm({ ...passwordForm, newPassword: e.target.value })
                }
                className="input-field"
                placeholder="Min 8 chars, 1 uppercase, 1 number"
              />
            </div>
            <button type="submit" disabled={savingPassword} className="btn-primary">
              {savingPassword ? 'Updating...' : 'Change Password'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
