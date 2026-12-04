import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
} from 'recharts';
import {
  CalendarCheck,
  Users,
  Package,
  MapPin,
  Clock,
  CheckCircle2,
  XCircle,
  DollarSign,
  Plane,
} from 'lucide-react';
import { SEO } from '../../components/SEO';
import { StatusBadge } from '../../components/StatusBadge';
import { TableSkeleton } from '../../components/Skeletons';
import { useSettings } from '../../contexts/SettingsContext';
import { api } from '../../services/api';
import { formatCurrency, formatDate } from '../../utils/format';

interface AnalyticsData {
  overview: {
    totalBookings: number;
    pendingBookings: number;
    confirmedBookings: number;
    cancelledBookings: number;
    upcomingTrips: number;
    totalCustomers: number;
    totalPackages: number;
    totalDestinations: number;
    totalRevenue: number;
  };
  monthlyStats: Array<{
    label: string;
    bookings: number;
    bookingValue: number;
    collectedRevenue: number;
  }>;
  popularPackages: Array<{
    _id: string;
    title: string;
    slug: string;
    bookingsCount: number;
    pricePerPerson: number;
    destination?: { name: string };
  }>;
  popularDestinations: Array<{
    _id: string;
    name: string;
    country: string;
    bookings: number;
    revenue: number;
  }>;
  recentBookings: Array<{
    _id: string;
    bookingRef: string;
    customerName: string;
    totalAmount: number;
    bookingStatus: string;
    createdAt: string;
    package?: { title: string };
  }>;
  recentInquiries: Array<{
    _id: string;
    type: string;
    name: string;
    email: string;
    subject?: string;
    preferredDestination?: string;
    status: string;
    createdAt: string;
  }>;
  recentActivities: Array<{
    _id: string;
    actorName: string;
    action: string;
    details?: string;
    createdAt: string;
  }>;
}

export const AdminOverview: React.FC = () => {
  const { settings } = useSettings();
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/analytics/dashboard')
      .then((res) => setData(res.data.data))
      .catch(() => { })
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="card-surface p-6">
        <TableSkeleton rows={8} />
      </div>
    );
  }

  if (!data) {
    return <p className="text-sm text-slate-text">Failed to load analytics.</p>;
  }

  const { overview } = data;
  const kpis = [
    { label: 'Total Revenue', value: formatCurrency(overview.totalRevenue, settings.currency), icon: DollarSign, color: 'text-teal' },
    { label: 'Total Bookings', value: overview.totalBookings, icon: CalendarCheck, color: 'text-ocean' },
    { label: 'Pending Requests', value: overview.pendingBookings, icon: Clock, color: 'text-sand-dark' },
    { label: 'Confirmed Bookings', value: overview.confirmedBookings, icon: CheckCircle2, color: 'text-teal' },
    { label: 'Upcoming Trips', value: overview.upcomingTrips, icon: Plane, color: 'text-ocean' },
    { label: 'Total Customers', value: overview.totalCustomers, icon: Users, color: 'text-ocean' },
    { label: 'Tour Packages', value: overview.totalPackages, icon: Package, color: 'text-teal' },
    { label: 'Destinations', value: overview.totalDestinations, icon: MapPin, color: 'text-ocean' },
    { label: 'Cancelled / Rejected', value: overview.cancelledBookings, icon: XCircle, color: 'text-red-500' },
  ];

  return (
    <div className="space-y-8">
      <SEO title="Admin Overview" />
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-navy sm:text-3xl">Executive Dashboard</h1>
          <p className="text-sm text-slate-text">
            Live metrics aggregated directly from MongoDB bookings, customers, and inquiries.
          </p>
        </div>
        <div className="flex gap-2">
          <Link to="/admin/bookings" className="btn-outline">
            Manage Bookings
          </Link>
          <Link to="/admin/packages" className="btn-primary">
            + Add Package
          </Link>
        </div>
      </div>

      {/* KPI Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        {kpis.map((kpi) => (
          <div key={kpi.label} className="card-surface p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-text">{kpi.label}</span>
              <kpi.icon className={`h-4 w-4 ${kpi.color}`} />
            </div>
            <p className="mt-2 font-serif text-2xl font-bold text-navy">{kpi.value}</p>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="card-surface p-6">
          <h2 className="font-display text-base font-semibold text-navy">
            Monthly Booking Volume
          </h2>
          <div className="mt-4 h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.monthlyStats}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5E2DC" />
                <XAxis dataKey="label" tick={{ fontSize: 12, fill: '#64707D' }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#64707D' }} />
                <Tooltip />
                <Bar dataKey="bookings" name="Bookings" fill="#112A46" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card-surface p-6">
          <h2 className="font-display text-base font-semibold text-navy">
            Booking Value vs Collected Revenue
          </h2>
          <div className="mt-4 h-72">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data.monthlyStats}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5E2DC" />
                <XAxis dataKey="label" tick={{ fontSize: 12, fill: '#64707D' }} />
                <YAxis tick={{ fontSize: 12, fill: '#64707D' }} />
                <Tooltip />
                <Line
                  type="monotone"
                  dataKey="bookingValue"
                  name="Booking Value"
                  stroke="#112A46"
                  strokeWidth={2.5}
                />
                <Line
                  type="monotone"
                  dataKey="collectedRevenue"
                  name="Collected Revenue"
                  stroke="#2A7B7E"
                  strokeWidth={2.5}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Popular Destinations & Packages */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="card-surface p-6">
          <h2 className="font-display text-base font-semibold text-navy">Popular Destinations</h2>
          <div className="mt-4 space-y-3">
            {data.popularDestinations.length === 0 ? (
              <p className="text-sm text-slate-text">No destination bookings recorded yet.</p>
            ) : (
              data.popularDestinations.map((dest) => (
                <div
                  key={dest._id}
                  className="flex items-center justify-between rounded-xl border border-borderLight px-4 py-3 text-sm"
                >
                  <div>
                    <p className="font-semibold text-navy">{dest.name}</p>
                    <p className="text-xs text-slate-text">{dest.country}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-ocean">{dest.bookings} booking(s)</p>
                    <p className="text-xs text-slate-text">
                      {formatCurrency(dest.revenue, settings.currency)}
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="card-surface p-6">
          <h2 className="font-display text-base font-semibold text-navy">
            Top Performing Tour Packages
          </h2>
          <div className="mt-4 space-y-3">
            {data.popularPackages.map((pkg) => (
              <div
                key={pkg._id}
                className="flex items-center justify-between rounded-xl border border-borderLight px-4 py-3 text-sm"
              >
                <div>
                  <p className="font-semibold text-navy">{pkg.title}</p>
                  <p className="text-xs text-slate-text">{pkg.destination?.name}</p>
                </div>
                <div className="text-right">
                  <p className="font-semibold text-teal">{pkg.bookingsCount} booked</p>
                  <p className="text-xs text-slate-text">
                    {formatCurrency(pkg.pricePerPerson, settings.currency)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Bookings, Inquiries & Activity */}
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="card-surface p-6 lg:col-span-2">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-base font-semibold text-navy">Recent Bookings</h2>
            <Link to="/admin/bookings" className="text-xs font-semibold text-ocean hover:underline">
              View all
            </Link>
          </div>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-borderLight text-slate-text">
                <tr>
                  <th className="py-2.5">Ref</th>
                  <th className="py-2.5">Guest</th>
                  <th className="py-2.5">Package</th>
                  <th className="py-2.5">Value</th>
                  <th className="py-2.5">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-borderLight">
                {data.recentBookings.map((b) => (
                  <tr key={b._id}>
                    <td className="py-3 font-mono font-semibold text-ocean">{b.bookingRef}</td>
                    <td className="py-3 text-navy">{b.customerName}</td>
                    <td className="py-3 text-slate-text">{b.package?.title || '—'}</td>
                    <td className="py-3 font-semibold text-navy">
                      {formatCurrency(b.totalAmount, settings.currency)}
                    </td>
                    <td className="py-3">
                      <StatusBadge status={b.bookingStatus} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="card-surface p-6">
          <h2 className="font-display text-base font-semibold text-navy">Recent Activity Log</h2>
          <div className="mt-4 space-y-3">
            {data.recentActivities.slice(0, 6).map((act) => (
              <div key={act._id} className="border-b border-borderLight pb-2.5 last:border-0 text-xs">
                <p className="font-semibold text-navy">
                  {act.actorName} • <span className="text-teal">{act.action}</span>
                </p>
                {act.details && <p className="mt-0.5 text-slate-text">{act.details}</p>}
                <p className="mt-0.5 text-[11px] text-slate-text/75">
                  {formatDate(act.createdAt)}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
