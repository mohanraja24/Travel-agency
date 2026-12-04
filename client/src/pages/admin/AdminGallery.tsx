import React, { useCallback, useEffect, useState } from 'react';
import { Plus, Trash2, Star, Upload } from 'lucide-react';
import { TableSkeleton } from '../../components/Skeletons';
import { useToast } from '../../contexts/ToastContext';
import { api, getErrorMessage } from '../../services/api';
import { GalleryItem } from '../../types';
import { resolveImageUrl } from '../../utils/format';

const GALLERY_CATEGORIES = [
  'Destinations',
  'Experiences',
  'Tour Highlights',
  'Luxury Stays',
  'Culture & Heritage',
];

export const AdminGallery: React.FC = () => {
  const { showToast } = useToast();
  const [items, setItems] = useState<GalleryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [form, setForm] = useState({
    title: '',
    caption: '',
    imageUrl: '',
    category: 'Destinations',
    isFeatured: true,
  });

  const loadGallery = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/gallery');
      setItems(res.data.data || []);
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadGallery();
  }, [loadGallery]);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const fd = new FormData();
    fd.append('image', file);
    setUploading(true);
    try {
      const res = await api.post('/upload/single', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setForm((prev) => ({ ...prev, imageUrl: res.data.data.url }));
      showToast('Photo uploaded.', 'success');
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    } finally {
      setUploading(false);
    }
  };

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/gallery', form);
      showToast('Photo added to gallery.', 'success');
      setForm({ title: '', caption: '', imageUrl: '', category: 'Destinations', isFeatured: true });
      loadGallery();
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  };

  const toggleFeatured = async (item: GalleryItem) => {
    try {
      await api.put(`/gallery/${item._id}`, { isFeatured: !item.isFeatured });
      loadGallery();
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Remove photo from gallery?')) return;
    try {
      await api.delete(`/gallery/${id}`);
      loadGallery();
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-navy">Gallery Management</h1>
        <p className="text-sm text-slate-text">
          Upload travel photography, organize categories, and manage featured homepage highlights.
        </p>
      </div>

      <form onSubmit={handleAdd} className="card-surface grid gap-4 p-6 sm:grid-cols-12">
        <div className="sm:col-span-3">
          <input
            required
            placeholder="Photo Title *"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            className="input-field"
          />
        </div>
        <div className="sm:col-span-3">
          <select
            value={form.category}
            onChange={(e) => setForm({ ...form, category: e.target.value })}
            className="input-field"
          >
            {GALLERY_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
        <div className="flex gap-2 sm:col-span-4">
          <input
            required
            placeholder="Image URL or upload *"
            value={form.imageUrl}
            onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
            className="input-field flex-1"
          />
          <label className="btn-outline cursor-pointer px-3">
            <Upload className="h-4 w-4" />
            {uploading ? '...' : 'Upload'}
            <input type="file" accept="image/*" onChange={handleUpload} className="hidden" />
          </label>
        </div>
        <div className="sm:col-span-2">
          <button type="submit" className="btn-primary w-full">
            <Plus className="h-4 w-4" /> Add
          </button>
        </div>
      </form>

      {loading ? (
        <div className="card-surface">
          <TableSkeleton />
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => (
            <div key={item._id} className="card-surface overflow-hidden">
              <img
                src={resolveImageUrl(item.imageUrl)}
                alt={item.title}
                className="h-48 w-full object-cover"
              />
              <div className="flex items-center justify-between p-4">
                <div>
                  <span className="text-[11px] font-semibold uppercase text-teal">
                    {item.category}
                  </span>
                  <h3 className="font-semibold text-navy">{item.title}</h3>
                </div>
                <div className="flex gap-1.5">
                  <button
                    onClick={() => toggleFeatured(item)}
                    className={`rounded-lg border p-2 ${
                      item.isFeatured
                        ? 'border-sand bg-sand/30 text-navy'
                        : 'border-borderLight text-slate-text'
                    }`}
                    title="Toggle Featured"
                  >
                    <Star className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => handleDelete(item._id)}
                    className="rounded-lg border border-red-200 p-2 text-red-600 hover:bg-red-50"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
