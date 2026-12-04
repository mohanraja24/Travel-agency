import React, { useCallback, useEffect, useState } from 'react';
import { Check, X, Star, Trash2, Plus } from 'lucide-react';
import { StatusBadge } from '../../components/StatusBadge';
import { TableSkeleton } from '../../components/Skeletons';
import { useToast } from '../../contexts/ToastContext';
import { api, getErrorMessage } from '../../services/api';
import { ReviewItem, TestimonialItem } from '../../types';

export const AdminReviews: React.FC = () => {
  const { showToast } = useToast();
  const [reviews, setReviews] = useState<ReviewItem[]>([]);
  const [testimonials, setTestimonials] = useState<TestimonialItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [newTest, setNewTest] = useState({
    customerName: '',
    customerLocation: '',
    tripName: '',
    quote: '',
    rating: 5,
  });

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [revRes, testRes] = await Promise.all([
        api.get('/reviews/admin/all'),
        api.get('/testimonials?includeAll=true'),
      ]);
      setReviews(revRes.data.data || []);
      setTestimonials(testRes.data.data || []);
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const moderateReview = async (id: string, payload: { status?: string; isFeatured?: boolean }) => {
    try {
      await api.patch(`/reviews/${id}/moderate`, payload);
      showToast('Review updated.', 'success');
      loadAll();
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  };

  const deleteReview = async (id: string) => {
    if (!window.confirm('Delete this review?')) return;
    try {
      await api.delete(`/reviews/${id}`);
      loadAll();
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  };

  const addTestimonial = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/testimonials', { ...newTest, isPublished: true, isFeatured: true });
      showToast('Testimonial published.', 'success');
      setNewTest({ customerName: '', customerLocation: '', tripName: '', quote: '', rating: 5 });
      loadAll();
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  };

  const deleteTestimonial = async (id: string) => {
    try {
      await api.delete(`/testimonials/${id}`);
      loadAll();
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  };

  if (loading) {
    return (
      <div className="card-surface">
        <TableSkeleton />
      </div>
    );
  }

  return (
    <div className="space-y-10">
      <div>
        <h1 className="text-2xl font-bold text-navy">Reviews & Testimonials</h1>
        <p className="text-sm text-slate-text">
          Moderate package reviews and curate homepage testimonials.
        </p>
      </div>

      {/* Package Reviews */}
      <div className="card-surface p-6">
        <h2 className="font-display text-lg font-semibold text-navy">Package Reviews</h2>
        <div className="mt-4 space-y-3">
          {reviews.map((rev) => (
            <div
              key={rev._id}
              className="flex flex-col justify-between gap-4 rounded-xl border border-borderLight p-4 sm:flex-row sm:items-center"
            >
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-semibold text-navy">{rev.user?.name}</span>
                  <StatusBadge status={rev.status} />
                  {rev.isFeatured && (
                    <span className="rounded-full bg-sand/40 px-2 py-0.5 text-[11px] font-semibold text-navy">
                      Featured
                    </span>
                  )}
                </div>
                <p className="mt-1 text-xs font-medium text-ocean">
                  {typeof rev.package === 'object' ? rev.package.title : 'Package'} • {rev.rating}{' '}
                  Stars
                </p>
                <p className="mt-1 text-sm font-semibold text-navy">{rev.title}</p>
                <p className="text-xs text-slate-text">{rev.comment}</p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => moderateReview(rev._id, { status: 'approved' })}
                  className="rounded-lg border border-teal/30 p-2 text-teal hover:bg-teal/10"
                  title="Approve"
                >
                  <Check className="h-4 w-4" />
                </button>
                <button
                  onClick={() => moderateReview(rev._id, { status: 'rejected' })}
                  className="rounded-lg border border-red-200 p-2 text-red-600 hover:bg-red-50"
                  title="Reject"
                >
                  <X className="h-4 w-4" />
                </button>
                <button
                  onClick={() => moderateReview(rev._id, { isFeatured: !rev.isFeatured })}
                  className={`rounded-lg border p-2 ${
                    rev.isFeatured
                      ? 'border-sand bg-sand/30 text-navy'
                      : 'border-borderLight text-slate-text'
                  }`}
                  title="Toggle Featured"
                >
                  <Star className="h-4 w-4" />
                </button>
                <button
                  onClick={() => deleteReview(rev._id)}
                  className="rounded-lg border border-red-200 p-2 text-red-600 hover:bg-red-50"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Testimonials */}
      <div className="grid gap-6 lg:grid-cols-3">
        <form onSubmit={addTestimonial} className="card-surface space-y-4 p-6">
          <h2 className="font-display text-lg font-semibold text-navy">Publish Testimonial</h2>
          <input
            required
            placeholder="Customer Name"
            value={newTest.customerName}
            onChange={(e) => setNewTest({ ...newTest, customerName: e.target.value })}
            className="input-field"
          />
          <input
            required
            placeholder="City, Country"
            value={newTest.customerLocation}
            onChange={(e) => setNewTest({ ...newTest, customerLocation: e.target.value })}
            className="input-field"
          />
          <input
            required
            placeholder="Trip Name"
            value={newTest.tripName}
            onChange={(e) => setNewTest({ ...newTest, tripName: e.target.value })}
            className="input-field"
          />
          <textarea
            required
            rows={3}
            placeholder="Quote..."
            value={newTest.quote}
            onChange={(e) => setNewTest({ ...newTest, quote: e.target.value })}
            className="input-field"
          />
          <button type="submit" className="btn-primary w-full">
            <Plus className="h-4 w-4" /> Add Testimonial
          </button>
        </form>

        <div className="card-surface space-y-3 p-6 lg:col-span-2">
          <h2 className="font-display text-lg font-semibold text-navy">Published Testimonials</h2>
          {testimonials.map((t) => (
            <div
              key={t._id}
              className="flex items-start justify-between gap-4 rounded-xl border border-borderLight p-4 text-sm"
            >
              <div>
                <p className="font-semibold text-navy">
                  {t.customerName}{' '}
                  <span className="font-normal text-slate-text">({t.customerLocation})</span>
                </p>
                <p className="text-xs text-teal">{t.tripName}</p>
                <p className="mt-1 text-xs text-slate-text">“{t.quote}”</p>
              </div>
              <button
                onClick={() => deleteTestimonial(t._id)}
                className="rounded-lg border border-red-200 p-1.5 text-red-600 hover:bg-red-50"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
