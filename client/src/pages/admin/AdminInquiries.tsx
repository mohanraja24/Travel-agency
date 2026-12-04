import React, { useCallback, useEffect, useState } from 'react';
import { Trash2, MessageSquarePlus } from 'lucide-react';
import { StatusBadge } from '../../components/StatusBadge';
import { TableSkeleton } from '../../components/Skeletons';
import { useToast } from '../../contexts/ToastContext';
import { api, getErrorMessage } from '../../services/api';
import { InquiryItem, User } from '../../types';
import { formatDate } from '../../utils/format';

export const AdminInquiries: React.FC = () => {
  const { showToast } = useToast();
  const [inquiries, setInquiries] = useState<InquiryItem[]>([]);
  const [managers, setManagers] = useState<User[]>([]);
  const [typeFilter, setTypeFilter] = useState('');
  const [loading, setLoading] = useState(true);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const q = typeFilter ? `?type=${typeFilter}&limit=50` : '?limit=50';
      const [inqRes, mgrRes] = await Promise.all([
        api.get(`/inquiries${q}`),
        api.get('/users?role=travel_manager&limit=20'),
      ]);
      setInquiries(inqRes.data.data || []);
      setManagers(mgrRes.data.data || []);
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    } finally {
      setLoading(false);
    }
  }, [typeFilter, showToast]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const updateInquiry = async (id: string, payload: Record<string, unknown>) => {
    try {
      await api.patch(`/inquiries/${id}`, payload);
      showToast('Inquiry updated.', 'success');
      loadData();
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  };

  const addNote = async (id: string) => {
    const note = window.prompt('Add internal concierge note:');
    if (!note || !note.trim()) return;
    await updateInquiry(id, { note: note.trim() });
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Delete this inquiry permanently?')) return;
    try {
      await api.delete(`/inquiries/${id}`);
      showToast('Inquiry deleted.', 'success');
      loadData();
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-navy">Inquiries & Custom Trip Requests</h1>
          <p className="text-sm text-slate-text">
            Assign custom trip briefs to travel managers, update status, and record internal notes.
          </p>
        </div>
        <select
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
          className="input-field w-52"
        >
          <option value="">All Types</option>
          <option value="custom_trip">Custom Trip Requests</option>
          <option value="contact">Contact Inquiries</option>
          <option value="newsletter">Newsletter Subscribers</option>
        </select>
      </div>

      {loading ? (
        <div className="card-surface">
          <TableSkeleton />
        </div>
      ) : (
        <div className="space-y-4">
          {inquiries.map((inq) => (
            <div key={inq._id} className="card-surface p-5">
              <div className="flex flex-col justify-between gap-4 lg:flex-row">
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-ocean/10 px-2.5 py-0.5 text-xs font-semibold uppercase text-ocean">
                      {inq.type.replace('_', ' ')}
                    </span>
                    <StatusBadge status={inq.status} />
                    <span className="text-xs text-slate-text">{formatDate(inq.createdAt)}</span>
                  </div>
                  <h3 className="font-display text-base font-bold text-navy">
                    {inq.name} <span className="font-normal text-slate-text">({inq.email})</span>
                  </h3>
                  {inq.preferredDestination && (
                    <p className="text-sm font-medium text-teal">
                      Destination: {inq.preferredDestination} • {inq.travelers} Traveler(s) •{' '}
                      {inq.budgetRange}
                    </p>
                  )}
                  {inq.subject && <p className="text-sm font-semibold text-navy">{inq.subject}</p>}
                  {(inq.message || inq.specialRequirements) && (
                    <p className="text-sm text-slate-text">
                      {inq.message || inq.specialRequirements}
                    </p>
                  )}
                  {inq.internalNotes && inq.internalNotes.length > 0 && (
                    <div className="mt-2 space-y-1 rounded-lg bg-ivory p-3 text-xs">
                      {inq.internalNotes.map((n, idx) => (
                        <p key={idx} className="text-navy">
                          <strong>{n.authorName}:</strong> {n.note}
                        </p>
                      ))}
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap items-start gap-2 lg:flex-col lg:items-end">
                  <select
                    value={inq.status}
                    onChange={(e) => updateInquiry(inq._id, { status: e.target.value })}
                    className="input-field w-40 py-1.5 text-xs"
                  >
                    <option value="new">New</option>
                    <option value="in_progress">In Progress</option>
                    <option value="quoted">Quoted</option>
                    <option value="resolved">Resolved</option>
                    <option value="closed">Closed</option>
                  </select>

                  <select
                    value={inq.assignedTo?._id || ''}
                    onChange={(e) => updateInquiry(inq._id, { assignedTo: e.target.value })}
                    className="input-field w-40 py-1.5 text-xs"
                  >
                    <option value="">Unassigned</option>
                    {managers.map((m) => (
                      <option key={m._id || m.id} value={m._id || m.id}>
                        {m.name}
                      </option>
                    ))}
                  </select>

                  <div className="flex gap-2">
                    <button
                      onClick={() => addNote(inq._id)}
                      className="btn-outline px-3 py-1.5 text-xs"
                    >
                      <MessageSquarePlus className="h-3.5 w-3.5" /> Note
                    </button>
                    <button
                      onClick={() => handleDelete(inq._id)}
                      className="rounded-lg border border-red-200 p-1.5 text-red-600 hover:bg-red-50"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
