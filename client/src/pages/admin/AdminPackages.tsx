import React, { useCallback, useEffect, useState } from 'react';
import { Plus, Edit2, Trash2, Eye, EyeOff, Upload, X } from 'lucide-react';
import { StatusBadge } from '../../components/StatusBadge';
import { TableSkeleton } from '../../components/Skeletons';
import { useSettings } from '../../contexts/SettingsContext';
import { useToast } from '../../contexts/ToastContext';
import { api, getErrorMessage } from '../../services/api';
import { Destination, ItineraryDay, TourPackage } from '../../types';
import { formatCurrency, resolveImageUrl } from '../../utils/format';

const PACKAGE_CATEGORIES = [
  'Domestic Tours',
  'International Tours',
  'Family Tours',
  'Honeymoon Packages',
  'Adventure Tours',
  'Group Tours',
  'Luxury Tours',
  'Weekend Getaways',
  'Customized Tours',
];

const emptyPkgForm = {
  title: '',
  destination: '',
  category: 'International Tours',
  durationDays: 5,
  durationNights: 4,
  pricePerPerson: 2400,
  discountPercentage: 0,
  offerTag: '',
  availableSeats: 16,
  maxGroupSize: 16,
  coverImage: '',
  overview: '',
  highlights: '',
  accommodationInfo: '4-star and 5-star curated boutique hotels',
  transportDetails: 'Private air-conditioned chauffeur transfers',
  inclusions: 'Accommodation, Daily Breakfast, Airport Transfers, Local Guide',
  exclusions: 'International Airfare, Travel Insurance, Personal Expenses',
  isFeatured: false,
  isSpecialOffer: false,
  isDomestic: false,
  isPublished: true,
};

export const AdminPackages: React.FC = () => {
  const { settings } = useSettings();
  const { showToast } = useToast();

  const [packages, setPackages] = useState<TourPackage[]>([]);
  const [destinations, setDestinations] = useState<Destination[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyPkgForm);
  const [itinerary, setItinerary] = useState<ItineraryDay[]>([
    { day: 1, title: 'Arrival & Welcome', description: 'Private transfer to hotel and welcome briefing.' },
  ]);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [pkgRes, destRes] = await Promise.all([
        api.get('/packages?includeUnpublished=true&limit=50'),
        api.get('/destinations?includeUnpublished=true&limit=50'),
      ]);
      setPackages(pkgRes.data.data || []);
      setDestinations(destRes.data.data || []);
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const openCreate = () => {
    setEditingId(null);
    setForm({ ...emptyPkgForm, destination: destinations[0]?._id || '' });
    setItinerary([
      { day: 1, title: 'Arrival & Welcome', description: 'Private transfer to hotel and welcome briefing.' },
    ]);
    setModalOpen(true);
  };

  const openEdit = (p: TourPackage) => {
    setEditingId(p._id);
    setForm({
      title: p.title,
      destination: p.destination?._id || '',
      category: p.category,
      durationDays: p.durationDays,
      durationNights: p.durationNights,
      pricePerPerson: p.pricePerPerson,
      discountPercentage: p.discountPercentage,
      offerTag: p.offerTag || '',
      availableSeats: p.availableSeats,
      maxGroupSize: p.maxGroupSize,
      coverImage: p.coverImage,
      overview: p.overview,
      highlights: (p.highlights || []).join(', '),
      accommodationInfo: p.accommodationInfo,
      transportDetails: p.transportDetails,
      inclusions: (p.inclusions || []).join(', '),
      exclusions: (p.exclusions || []).join(', '),
      isFeatured: p.isFeatured,
      isSpecialOffer: p.isSpecialOffer,
      isDomestic: p.isDomestic,
      isPublished: p.isPublished,
    });
    setItinerary(
      p.itinerary && p.itinerary.length > 0
        ? p.itinerary
        : [{ day: 1, title: 'Arrival', description: 'Arrive at destination.' }]
    );
    setModalOpen(true);
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const fd = new FormData();
    fd.append('image', file);
    setUploading(true);
    try {
      const res = await api.post('/upload/single', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setForm((prev) => ({ ...prev, coverImage: res.data.data.url }));
      showToast('Package image uploaded.', 'success');
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    } finally {
      setUploading(false);
    }
  };

  const addItineraryDay = () => {
    setItinerary((prev) => [
      ...prev,
      { day: prev.length + 1, title: '', description: '' },
    ]);
  };

  const updateDay = (idx: number, field: keyof ItineraryDay, value: string | number) => {
    setItinerary((prev) => prev.map((d, i) => (i === idx ? { ...d, [field]: value } : d)));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        ...form,
        durationDays: Number(form.durationDays),
        durationNights: Number(form.durationNights),
        pricePerPerson: Number(form.pricePerPerson),
        discountPercentage: Number(form.discountPercentage),
        availableSeats: Number(form.availableSeats),
        maxGroupSize: Number(form.maxGroupSize),
        highlights: form.highlights.split(',').map((s) => s.trim()).filter(Boolean),
        inclusions: form.inclusions.split(',').map((s) => s.trim()).filter(Boolean),
        exclusions: form.exclusions.split(',').map((s) => s.trim()).filter(Boolean),
        itinerary: itinerary.filter((d) => d.title.trim() && d.description.trim()),
      };

      if (editingId) {
        await api.put(`/packages/${editingId}`, payload);
        showToast('Tour package updated.', 'success');
      } else {
        await api.post('/packages', payload);
        showToast('Tour package created.', 'success');
      }
      setModalOpen(false);
      loadData();
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    } finally {
      setSaving(false);
    }
  };

  const togglePublish = async (id: string) => {
    try {
      await api.patch(`/packages/${id}/publish`);
      loadData();
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  };

  const handleDelete = async (id: string, title: string) => {
    if (!window.confirm(`Delete tour package "${title}"?`)) return;
    try {
      await api.delete(`/packages/${id}`);
      showToast('Package deleted.', 'success');
      loadData();
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-navy">Tour Package Management</h1>
          <p className="text-sm text-slate-text">
            Create itineraries, manage seats, configure offers, and toggle visibility.
          </p>
        </div>
        <button onClick={openCreate} className="btn-primary">
          <Plus className="h-4 w-4" /> Create Package
        </button>
      </div>

      <div className="card-surface overflow-hidden">
        {loading ? (
          <TableSkeleton />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-borderLight bg-ivory text-xs uppercase text-slate-text">
                <tr>
                  <th className="px-5 py-3.5">Tour Package</th>
                  <th className="px-5 py-3.5">Destination</th>
                  <th className="px-5 py-3.5">Duration</th>
                  <th className="px-5 py-3.5">Price</th>
                  <th className="px-5 py-3.5">Seats</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-borderLight">
                {packages.map((p) => (
                  <tr key={p._id}>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <img
                          src={resolveImageUrl(p.coverImage)}
                          alt={p.title}
                          className="h-11 w-14 rounded-lg object-cover"
                        />
                        <div>
                          <p className="font-semibold text-navy">{p.title}</p>
                          <p className="text-xs text-slate-text">{p.category}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3.5 text-xs text-slate-text">
                      {p.destination?.name || '—'}
                    </td>
                    <td className="px-5 py-3.5 text-xs text-navy">
                      {p.durationDays}D / {p.durationNights}N
                    </td>
                    <td className="px-5 py-3.5 font-semibold text-ocean">
                      {formatCurrency(p.pricePerPerson, settings.currency)}
                      {p.discountPercentage > 0 && (
                        <span className="ml-1 text-xs text-teal">(-{p.discountPercentage}%)</span>
                      )}
                    </td>
                    <td className="px-5 py-3.5 text-xs font-medium text-navy">
                      {p.availableSeats} / {p.maxGroupSize}
                    </td>
                    <td className="px-5 py-3.5">
                      <StatusBadge status={p.isPublished ? 'approved' : 'pending'} />
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex justify-end gap-2">
                        <button
                          onClick={() => togglePublish(p._id)}
                          className="rounded-lg border border-borderLight p-2 text-navy hover:bg-ivory"
                          title="Toggle Publish"
                        >
                          {p.isPublished ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </button>
                        <button
                          onClick={() => openEdit(p)}
                          className="rounded-lg border border-borderLight p-2 text-ocean hover:bg-ivory"
                        >
                          <Edit2 className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(p._id, p.title)}
                          className="rounded-lg border border-red-200 p-2 text-red-600 hover:bg-red-50"
                        >
                          <Trash2 className="h-4 w-4" />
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

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ocean-dark/60 p-4">
          <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-borderLight pb-4">
              <h2 className="text-xl font-bold text-navy">
                {editingId ? 'Edit Tour Package' : 'Create Tour Package'}
              </h2>
              <button onClick={() => setModalOpen(false)} className="text-slate-text hover:text-navy">
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="mt-5 space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-semibold text-navy">Title *</label>
                  <input
                    required
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-navy">
                    Destination *
                  </label>
                  <select
                    required
                    value={form.destination}
                    onChange={(e) => setForm({ ...form, destination: e.target.value })}
                    className="input-field"
                  >
                    {destinations.map((d) => (
                      <option key={d._id} value={d._id}>
                        {d.name} ({d.country})
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-navy">Category *</label>
                  <select
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    className="input-field"
                  >
                    {PACKAGE_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-navy">Days *</label>
                    <input
                      type="number"
                      min={1}
                      required
                      value={form.durationDays}
                      onChange={(e) => setForm({ ...form, durationDays: Number(e.target.value) })}
                      className="input-field"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-navy">Nights *</label>
                    <input
                      type="number"
                      min={0}
                      required
                      value={form.durationNights}
                      onChange={(e) => setForm({ ...form, durationNights: Number(e.target.value) })}
                      className="input-field"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-navy">
                      Price/Person *
                    </label>
                    <input
                      type="number"
                      min={0}
                      required
                      value={form.pricePerPerson}
                      onChange={(e) =>
                        setForm({ ...form, pricePerPerson: Number(e.target.value) })
                      }
                      className="input-field"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-navy">
                      Discount (%)
                    </label>
                    <input
                      type="number"
                      min={0}
                      max={90}
                      value={form.discountPercentage}
                      onChange={(e) =>
                        setForm({ ...form, discountPercentage: Number(e.target.value) })
                      }
                      className="input-field"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-navy">
                      Available Seats *
                    </label>
                    <input
                      type="number"
                      min={0}
                      required
                      value={form.availableSeats}
                      onChange={(e) =>
                        setForm({ ...form, availableSeats: Number(e.target.value) })
                      }
                      className="input-field"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-navy">
                      Offer Badge
                    </label>
                    <input
                      value={form.offerTag}
                      onChange={(e) => setForm({ ...form, offerTag: e.target.value })}
                      className="input-field"
                      placeholder="e.g. Early Bird 10%"
                    />
                  </div>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-navy">
                    Cover Image *
                  </label>
                  <div className="flex gap-2">
                    <input
                      required
                      value={form.coverImage}
                      onChange={(e) => setForm({ ...form, coverImage: e.target.value })}
                      className="input-field flex-1"
                    />
                    <label className="btn-outline cursor-pointer px-3">
                      <Upload className="h-4 w-4" />
                      {uploading ? '...' : 'Upload'}
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleImageUpload}
                        className="hidden"
                      />
                    </label>
                  </div>
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-navy">Overview *</label>
                <textarea
                  required
                  minLength={20}
                  rows={3}
                  value={form.overview}
                  onChange={(e) => setForm({ ...form, overview: e.target.value })}
                  className="input-field"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-navy">
                    Accommodation Info *
                  </label>
                  <input
                    required
                    value={form.accommodationInfo}
                    onChange={(e) => setForm({ ...form, accommodationInfo: e.target.value })}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-navy">
                    Transport Details *
                  </label>
                  <input
                    required
                    value={form.transportDetails}
                    onChange={(e) => setForm({ ...form, transportDetails: e.target.value })}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-navy">
                    Inclusions (comma-separated)
                  </label>
                  <input
                    value={form.inclusions}
                    onChange={(e) => setForm({ ...form, inclusions: e.target.value })}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-navy">
                    Exclusions (comma-separated)
                  </label>
                  <input
                    value={form.exclusions}
                    onChange={(e) => setForm({ ...form, exclusions: e.target.value })}
                    className="input-field"
                  />
                </div>
              </div>

              {/* Itinerary Builder */}
              <div className="rounded-xl border border-borderLight bg-ivory p-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-bold uppercase text-navy">Day-by-Day Itinerary</h3>
                  <button
                    type="button"
                    onClick={addItineraryDay}
                    className="text-xs font-semibold text-ocean hover:underline"
                  >
                    + Add Day
                  </button>
                </div>
                <div className="mt-3 space-y-3">
                  {itinerary.map((day, idx) => (
                    <div key={idx} className="grid gap-2 rounded-lg bg-white p-3 sm:grid-cols-12">
                      <input
                        type="number"
                        min={1}
                        value={day.day}
                        onChange={(e) => updateDay(idx, 'day', Number(e.target.value))}
                        className="input-field sm:col-span-2"
                        placeholder="Day"
                      />
                      <input
                        value={day.title}
                        onChange={(e) => updateDay(idx, 'title', e.target.value)}
                        className="input-field sm:col-span-4"
                        placeholder="Day Title"
                      />
                      <input
                        value={day.description}
                        onChange={(e) => updateDay(idx, 'description', e.target.value)}
                        className="input-field sm:col-span-6"
                        placeholder="Activities & details"
                      />
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap gap-5 text-sm">
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={form.isFeatured}
                    onChange={(e) => setForm({ ...form, isFeatured: e.target.checked })}
                  />
                  Featured
                </label>
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={form.isSpecialOffer}
                    onChange={(e) => setForm({ ...form, isSpecialOffer: e.target.checked })}
                  />
                  Special Offer
                </label>
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={form.isDomestic}
                    onChange={(e) => setForm({ ...form, isDomestic: e.target.checked })}
                  />
                  Domestic Tour
                </label>
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={form.isPublished}
                    onChange={(e) => setForm({ ...form, isPublished: e.target.checked })}
                  />
                  Published
                </label>
              </div>

              <div className="flex justify-end gap-3 border-t border-borderLight pt-4">
                <button type="button" onClick={() => setModalOpen(false)} className="btn-outline">
                  Cancel
                </button>
                <button type="submit" disabled={saving} className="btn-primary">
                  {saving ? 'Saving...' : 'Save Tour Package'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
