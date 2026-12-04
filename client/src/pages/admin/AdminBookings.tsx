import React, { useCallback, useEffect, useState } from 'react';
import { Download, Search, CheckCircle2, XCircle, DollarSign } from 'lucide-react';
import { StatusBadge } from '../../components/StatusBadge';
import { TableSkeleton } from '../../components/Skeletons';
import { useSettings } from '../../contexts/SettingsContext';
import { useToast } from '../../contexts/ToastContext';
import { api, getErrorMessage } from '../../services/api';
import { Booking } from '../../types';
import { formatCurrency, formatDate } from '../../utils/format';

export const AdminBookings: React.FC = () => {
  const { settings } = useSettings();
  const { showToast } = useToast();

  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [travelDateFrom, setTravelDateFrom] = useState('');

  const loadBookings = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      params.set('limit', '40');
      if (search.trim()) params.set('search', search.trim());
      if (statusFilter) params.set('status', statusFilter);
      if (travelDateFrom) params.set('travelDateFrom', travelDateFrom);

      const res = await api.get(`/bookings?${params.toString()}`);
      setBookings(res.data.data || []);
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter, travelDateFrom, showToast]);

  useEffect(() => {
    loadBookings();
  }, [loadBookings]);

  const updateStatus = async (bookingId: string, bookingStatus: string) => {
    try {
      await api.patch(`/bookings/${bookingId}/status`, { bookingStatus });
      showToast(`Booking updated to ${bookingStatus}.`, 'success');
      loadBookings();
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  };

  const handleManualPayment = async (booking: Booking) => {
    const remaining = Math.max(0, booking.totalAmount - booking.amountPaid);
    const val = window.prompt(
      `Record offline/bank payment for ${booking.bookingRef} (Balance due: ${remaining.toFixed(
        2
      )}):`,
      remaining.toFixed(2)
    );
    if (!val) return;
    const amount = Number(val);
    if (Number.isNaN(amount) || amount <= 0) return;
    try {
      await api.post('/payments/manual', {
        bookingId: booking._id,
        amount,
        action: 'payment',
      });
      showToast('Payment recorded successfully.', 'success');
      loadBookings();
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  };

  const handleExportCsv = async () => {
    try {
      const q = statusFilter ? `?status=${statusFilter}` : '';
      const res = await api.get(`/bookings/export/csv${q}`, { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'bookings-report.csv');
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  };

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

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-navy">Booking Management</h1>
          <p className="text-sm text-slate-text">
            Review reservations, confirm departures, generate PDF vouchers, and export CSV reports.
          </p>
        </div>
        <button onClick={handleExportCsv} className="btn-outline">
          <Download className="h-4 w-4" /> Export CSV Report
        </button>
      </div>

      {/* Filters */}
      <div className="card-surface grid gap-3 p-4 sm:grid-cols-4">
        <div className="relative sm:col-span-2">
          <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-text" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by ref, customer name, or email..."
            className="input-field pl-10"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="input-field"
        >
          <option value="">All Statuses</option>
          <option value="pending">Pending</option>
          <option value="confirmed">Confirmed</option>
          <option value="completed">Completed</option>
          <option value="rejected">Rejected</option>
          <option value="cancelled">Cancelled</option>
        </select>
        <input
          type="date"
          value={travelDateFrom}
          onChange={(e) => setTravelDateFrom(e.target.value)}
          className="input-field"
          aria-label="Filter from travel date"
        />
      </div>

      <div className="card-surface overflow-hidden">
        {loading ? (
          <TableSkeleton />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-borderLight bg-ivory text-xs uppercase text-slate-text">
                <tr>
                  <th className="px-4 py-3.5">Ref & Travel Date</th>
                  <th className="px-4 py-3.5">Customer</th>
                  <th className="px-4 py-3.5">Package</th>
                  <th className="px-4 py-3.5">Amount / Paid</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-4 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-borderLight">
                {bookings.map((b) => (
                  <tr key={b._id}>
                    <td className="px-4 py-3.5">
                      <p className="font-mono text-xs font-bold text-ocean">{b.bookingRef}</p>
                      <p className="text-xs text-slate-text">{formatDate(b.travelDate)}</p>
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="font-semibold text-navy">{b.customerName}</p>
                      <p className="text-xs text-slate-text">{b.customerEmail}</p>
                    </td>
                    <td className="px-4 py-3.5 text-xs">
                      <p className="font-medium text-navy">{b.package?.title || '—'}</p>
                      <p className="text-slate-text">
                        {b.adults}A, {b.children}C • {b.rooms} Room(s)
                      </p>
                    </td>
                    <td className="px-4 py-3.5 text-xs">
                      <p className="font-bold text-navy">
                        {formatCurrency(b.totalAmount, settings.currency)}
                      </p>
                      <p className="text-teal">
                        Paid: {formatCurrency(b.amountPaid, settings.currency)}
                      </p>
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex flex-col gap-1 items-start">
                        <StatusBadge status={b.bookingStatus} />
                        <StatusBadge status={b.paymentStatus} />
                      </div>
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex justify-end gap-1.5">
                        {b.bookingStatus === 'pending' && (
                          <>
                            <button
                              onClick={() => updateStatus(b._id, 'confirmed')}
                              className="rounded-lg border border-teal/30 p-1.5 text-teal hover:bg-teal/10"
                              title="Confirm Booking"
                            >
                              <CheckCircle2 className="h-4 w-4" />
                            </button>
                            <button
                              onClick={() => updateStatus(b._id, 'rejected')}
                              className="rounded-lg border border-red-200 p-1.5 text-red-600 hover:bg-red-50"
                              title="Reject Booking"
                            >
                              <XCircle className="h-4 w-4" />
                            </button>
                          </>
                        )}
                        {b.bookingStatus === 'confirmed' && (
                          <button
                            onClick={() => updateStatus(b._id, 'completed')}
                            className="rounded-lg border border-ocean/25 px-2.5 py-1 text-xs font-semibold text-ocean hover:bg-ivory"
                          >
                            Mark Completed
                          </button>
                        )}
                        {b.paymentStatus !== 'paid' &&
                          !['cancelled', 'rejected'].includes(b.bookingStatus) && (
                            <button
                              onClick={() => handleManualPayment(b)}
                              className="rounded-lg border border-borderLight p-1.5 text-ocean hover:bg-ivory"
                              title="Record Payment"
                            >
                              <DollarSign className="h-4 w-4" />
                            </button>
                          )}
                        <button
                          onClick={() => handleDownloadPdf(b)}
                          className="rounded-lg border border-borderLight p-1.5 text-navy hover:bg-ivory"
                          title="Download PDF"
                        >
                          <Download className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
