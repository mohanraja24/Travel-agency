import React, { useCallback, useEffect, useState } from 'react';
import { Plus, Edit2, Trash2, Eye, EyeOff, Upload, X } from 'lucide-react';
import { StatusBadge } from '../../components/StatusBadge';
import { TableSkeleton } from '../../components/Skeletons';
import { useToast } from '../../contexts/ToastContext';
import { api, getErrorMessage } from '../../services/api';
import { Destination } from '../../types';
import { resolveImageUrl } from '../../utils/format';

const CATEGORIES = [
  'Beach Destinations',
  'Hill Stations',
  'Adventure Destinations',
  'Cultural Destinations',
  'Wildlife Tourism',
  'Honeymoon Destinations',
  'Family Destinations',
  'Luxury Destinations',
];

const emptyForm = {
  name: '',
  country: '',
  continent: 'Europe',
  region: '',
  category: 'Luxury Destinations',
  tagline: '',
  overview: '',
  coverImage: '',
  bestTimeToVisit: '',
  popularAttractions: '',
  activities: '',
  lat: 0,
  lng: 0,
  isFeatured: false,
  isPopular: false,
  isPublished: true,
};

export const AdminDestinations: React.FC = () => {
  const { showToast } = useToast();
  const [destinations, setDestinations] = useState<Destination[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const loadDestinations = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/destinations?includeUnpublished=true&limit=50');
      setDestinations(res.data.data || []);
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadDestinations();
  }, [loadDestinations]);

  const openCreate = () => {
    setEditingId(null);
    setForm(emptyForm);
    setModalOpen(true);
  };

  const openEdit = (d: Destination) => {
    setEditingId(d._id);
    setForm({
      name: d.name,
      country: d.country,
      continent: d.continent,
      region: d.region,
      category: d.category,
      tagline: d.tagline,
      overview: d.overview,
      coverImage: d.coverImage,
      bestTimeToVisit: d.bestTimeToVisit,
      popularAttractions: (d.popularAttractions || []).join(', '),
      activities: (d.activities || []).join(', '),
      lat: d.coordinates?.lat || 0,
      lng: d.coordinates?.lng || 0,
      isFeatured: d.isFeatured,
      isPopular: d.isPopular,
      isPublished: d.isPublished,
    });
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
      showToast('Cover image uploaded.', 'success');
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        name: form.name,
        country: form.country,
        continent: form.continent,
        region: form.region,
        category: form.category,
        tagline: form.tagline,
        overview: form.overview,
        coverImage: form.coverImage,
        bestTimeToVisit: form.bestTimeToVisit,
        popularAttractions: form.popularAttractions
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        activities: form.activities
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        coordinates: { lat: Number(form.lat), lng: Number(form.lng) },
        isFeatured: form.isFeatured,
        isPopular: form.isPopular,
        isPublished: form.isPublished,
      };

      if (editingId) {
        await api.put(`/destinations/${editingId}`, payload);
        showToast('Destination updated.', 'success');
      } else {
        await api.post('/destinations', payload);
        showToast('Destination created.', 'success');
      }
      setModalOpen(false);
      loadDestinations();
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    } finally {
      setSaving(false);
    }
  };

  const togglePublish = async (id: string) => {
    try {
      await api.patch(`/destinations/${id}/publish`);
      loadDestinations();
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  };

  const handleDelete = async (id: string, name: string) => {
    if (!window.confirm(`Delete destination "${name}"?`)) return;
    try {
      await api.delete(`/destinations/${id}`);
      showToast('Destination deleted.', 'success');
      loadDestinations();
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-navy">Destination Management</h1>
          <p className="text-sm text-slate-text">
            Manage global regions, highlights, coordinates, and publication visibility.
          </p>
        </div>
        <button onClick={openCreate} className="btn-primary">
          <Plus className="h-4 w-4" /> Add Destination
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
                  <th className="px-5 py-3.5">Destination</th>
                  <th className="px-5 py-3.5">Location</th>
                  <th className="px-5 py-3.5">Category</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-borderLight">
                {destinations.map((d) => (
                  <tr key={d._id}>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <img
                          src={resolveImageUrl(d.coverImage)}
                          alt={d.name}
                          className="h-11 w-14 rounded-lg object-cover"
                        />
                        <div>
                          <p className="font-semibold text-navy">{d.name}</p>
                          <p className="text-xs text-slate-text">/{d.slug}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3.5 text-xs text-slate-text">
                      {d.country} ({d.continent})
                    </td>
                    <td className="px-5 py-3.5 text-xs text-navy">{d.category}</td>
                    <td className="px-5 py-3.5">
                      <StatusBadge status={d.isPublished ? 'approved' : 'pending'} />
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex justify-end gap-2">
                        <button
                          onClick={() => togglePublish(d._id)}
                          className="rounded-lg border border-borderLight p-2 text-navy hover:bg-ivory"
                          title={d.isPublished ? 'Unpublish' : 'Publish'}
                        >
                          {d.isPublished ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </button>
                        <button
                          onClick={() => openEdit(d)}
                          className="rounded-lg border border-borderLight p-2 text-ocean hover:bg-ivory"
                          title="Edit"
                        >
                          <Edit2 className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(d._id, d.name)}
                          className="rounded-lg border border-red-200 p-2 text-red-600 hover:bg-red-50"
                          title="Delete"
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

      {/* Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ocean-dark/60 p-4">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-borderLight pb-4">
              <h2 className="text-xl font-bold text-navy">
                {editingId ? 'Edit Destination' : 'Add Destination'}
              </h2>
              <button onClick={() => setModalOpen(false)} className="text-slate-text hover:text-navy">
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="mt-5 space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-navy">Name *</label>
                  <input
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-navy">Country *</label>
                  <input
                    required
                    value={form.country}
                    onChange={(e) => setForm({ ...form, country: e.target.value })}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-navy">Continent *</label>
                  <input
                    required
                    value={form.continent}
                    onChange={(e) => setForm({ ...form, continent: e.target.value })}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-navy">Region *</label>
                  <input
                    required
                    value={form.region}
                    onChange={(e) => setForm({ ...form, region: e.target.value })}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-navy">Category *</label>
                  <select
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    className="input-field"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-navy">
                    Best Time to Visit *
                  </label>
                  <input
                    required
                    value={form.bestTimeToVisit}
                    onChange={(e) => setForm({ ...form, bestTimeToVisit: e.target.value })}
                    className="input-field"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-navy">Tagline *</label>
                <input
                  required
                  value={form.tagline}
                  onChange={(e) => setForm({ ...form, tagline: e.target.value })}
                  className="input-field"
                />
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

              <div>
                <label className="mb-1 block text-xs font-semibold text-navy">
                  Cover Image URL or Upload *
                </label>
                <div className="flex gap-2">
                  <input
                    required
                    value={form.coverImage}
                    onChange={(e) => setForm({ ...form, coverImage: e.target.value })}
                    className="input-field flex-1"
                    placeholder="https://... or upload image"
                  />
                  <label className="btn-outline cursor-pointer">
                    <Upload className="h-4 w-4" />
                    {uploading ? 'Uploading...' : 'Upload'}
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageUpload}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-navy">
                    Attractions (comma-separated)
                  </label>
                  <input
                    value={form.popularAttractions}
                    onChange={(e) => setForm({ ...form, popularAttractions: e.target.value })}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-navy">
                    Activities (comma-separated)
                  </label>
                  <input
                    value={form.activities}
                    onChange={(e) => setForm({ ...form, activities: e.target.value })}
                    className="input-field"
                  />
                </div>
              </div>

              <div className="flex flex-wrap gap-5 pt-2 text-sm">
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
                    checked={form.isPopular}
                    onChange={(e) => setForm({ ...form, isPopular: e.target.checked })}
                  />
                  Popular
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
                  {saving ? 'Saving...' : 'Save Destination'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
