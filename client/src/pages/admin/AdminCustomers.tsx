import React, { useCallback, useEffect, useState } from 'react';
import { Search, UserCheck, UserX, Eye, X } from 'lucide-react';
import { StatusBadge } from '../../components/StatusBadge';
import { TableSkeleton } from '../../components/Skeletons';
import { useAuth } from '../../contexts/AuthContext';
import { useSettings } from '../../contexts/SettingsContext';
import { useToast } from '../../contexts/ToastContext';
import { api, getErrorMessage } from '../../services/api';
import { Booking, User } from '../../types';
import { formatCurrency, formatDate } from '../../utils/format';

export const AdminCustomers: React.FC = () => {
  const { user: currentUser } = useAuth();
  const { settings } = useSettings();
  const { showToast } = useToast();

  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [selectedDetail, setSelectedDetail] = useState<{
    user: User;
    bookings: Booking[];
  } | null>(null);

  const loadUsers = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      params.set('limit', '50');
      if (search.trim()) params.set('search', search.trim());
      if (roleFilter) params.set('role', roleFilter);

      const res = await api.get(`/users?${params.toString()}`);
      setUsers(res.data.data || []);
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    } finally {
      setLoading(false);
    }
  }, [search, roleFilter, showToast]);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  const toggleActive = async (u: User) => {
    try {
      const id = u._id || u.id;
      await api.patch(`/users/${id}`, { isActive: !u.isActive });
      showToast(`Account ${!u.isActive ? 'activated' : 'deactivated'}.`, 'success');
      loadUsers();
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  };

  const viewProfile = async (id: string) => {
    try {
      const res = await api.get(`/users/${id}`);
      setSelectedDetail(res.data.data);
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-navy">Customers & Team Management</h1>
        <p className="text-sm text-slate-text">
          View customer profiles, booking histories, and account activation status.
        </p>
      </div>

      <div className="card-surface grid gap-3 p-4 sm:grid-cols-3">
        <div className="relative sm:col-span-2">
          <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-text" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, email, or phone..."
            className="input-field pl-10"
          />
        </div>
        <select
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value)}
          className="input-field"
        >
          <option value="">All Roles</option>
          <option value="customer">Customer</option>
          <option value="travel_manager">Travel Manager</option>
          <option value="admin">Admin</option>
          <option value="super_admin">Super Admin</option>
        </select>
      </div>

      <div className="card-surface overflow-hidden">
        {loading ? (
          <TableSkeleton />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-borderLight bg-ivory text-xs uppercase text-slate-text">
                <tr>
                  <th className="px-5 py-3.5">User</th>
                  <th className="px-5 py-3.5">Role</th>
                  <th className="px-5 py-3.5">Bookings</th>
                  <th className="px-5 py-3.5">Total Spent</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-borderLight">
                {users.map((u) => {
                  const uid = u._id || u.id;
                  return (
                    <tr key={uid}>
                      <td className="px-5 py-3.5">
                        <p className="font-semibold text-navy">{u.name}</p>
                        <p className="text-xs text-slate-text">{u.email}</p>
                      </td>
                      <td className="px-5 py-3.5 text-xs capitalize text-navy">
                        {u.role.replace(/_/g, ' ')}
                      </td>
                      <td className="px-5 py-3.5 text-xs font-medium text-navy">
                        {u.bookingsCount || 0}
                      </td>
                      <td className="px-5 py-3.5 text-xs font-semibold text-ocean">
                        {formatCurrency(u.totalSpent || 0, settings.currency)}
                      </td>
                      <td className="px-5 py-3.5">
                        <StatusBadge status={u.isActive ? 'approved' : 'cancelled'} />
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="flex justify-end gap-2">
                          <button
                            onClick={() => viewProfile(uid)}
                            className="rounded-lg border border-borderLight p-2 text-ocean hover:bg-ivory"
                            title="View Profile & Bookings"
                          >
                            <Eye className="h-4 w-4" />
                          </button>
                          {['super_admin', 'admin'].includes(currentUser?.role || '') &&
                            uid !== currentUser?.id && (
                              <button
                                onClick={() => toggleActive(u)}
                                className={`rounded-lg border p-2 ${
                                  u.isActive
                                    ? 'border-red-200 text-red-600 hover:bg-red-50'
                                    : 'border-teal/30 text-teal hover:bg-teal/10'
                                }`}
                                title={u.isActive ? 'Deactivate' : 'Activate'}
                              >
                                {u.isActive ? (
                                  <UserX className="h-4 w-4" />
                                ) : (
                                  <UserCheck className="h-4 w-4" />
                                )}
                              </button>
                            )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {selectedDetail && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ocean-dark/60 p-4">
          <div className="max-h-[85vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-borderLight pb-4">
              <div>
                <h2 className="text-xl font-bold text-navy">{selectedDetail.user.name}</h2>
                <p className="text-xs text-slate-text">{selectedDetail.user.email}</p>
              </div>
              <button
                onClick={() => setSelectedDetail(null)}
                className="text-slate-text hover:text-navy"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="mt-4 space-y-3">
              <h3 className="text-xs font-bold uppercase text-navy">
                Booking History ({selectedDetail.bookings.length})
              </h3>
              {selectedDetail.bookings.length === 0 ? (
                <p className="text-sm text-slate-text">No bookings recorded for this user.</p>
              ) : (
                selectedDetail.bookings.map((b) => (
                  <div
                    key={b._id}
                    className="flex items-center justify-between rounded-xl border border-borderLight p-3 text-xs"
                  >
                    <div>
                      <p className="font-mono font-semibold text-ocean">{b.bookingRef}</p>
                      <p className="text-navy">{b.package?.title}</p>
                      <p className="text-slate-text">{formatDate(b.travelDate)}</p>
                    </div>
                    <div className="text-right space-y-1">
                      <StatusBadge status={b.bookingStatus} />
                      <p className="font-semibold text-navy">
                        {formatCurrency(b.totalAmount, settings.currency)}
                      </p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
