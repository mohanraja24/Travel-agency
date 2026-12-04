import React, { useState } from 'react';
import { Save } from 'lucide-react';
import { useSettings } from '../../contexts/SettingsContext';
import { useToast } from '../../contexts/ToastContext';
import { api, getErrorMessage } from '../../services/api';

export const AdminSettings: React.FC = () => {
  const { settings, refreshSettings } = useSettings();
  const { showToast } = useToast();

  const [form, setForm] = useState({
    companyName: settings.companyName,
    tagline: settings.tagline,
    email: settings.email,
    phone: settings.phone,
    officeAddress: settings.officeAddress,
    businessHours: settings.businessHours,
    footerContent: settings.footerContent,
    currency: settings.currency,
    taxPercentage: settings.taxPercentage,
    advancePaymentPercentage: settings.advancePaymentPercentage,
    metaTitle: settings.seo?.metaTitle || '',
    metaDescription: settings.seo?.metaDescription || '',
    instagram: settings.socialLinks?.instagram || '',
    facebook: settings.socialLinks?.facebook || '',
    linkedin: settings.socialLinks?.linkedin || '',
  });
  const [saving, setSaving] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.put('/settings', {
        companyName: form.companyName,
        tagline: form.tagline,
        email: form.email,
        phone: form.phone,
        officeAddress: form.officeAddress,
        businessHours: form.businessHours,
        footerContent: form.footerContent,
        currency: form.currency,
        taxPercentage: Number(form.taxPercentage),
        advancePaymentPercentage: Number(form.advancePaymentPercentage),
        seo: {
          metaTitle: form.metaTitle,
          metaDescription: form.metaDescription,
        },
        socialLinks: {
          instagram: form.instagram,
          facebook: form.facebook,
          linkedin: form.linkedin,
        },
      });
      await refreshSettings();
      showToast('Website settings updated!', 'success');
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-navy">Website Settings</h1>
        <p className="text-sm text-slate-text">
          Configure company identity, contact info, SEO tags, social links, and billing rates.
        </p>
      </div>

      <form onSubmit={handleSave} className="card-surface max-w-4xl space-y-6 p-7">
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase text-navy">
              Company Name
            </label>
            <input
              value={form.companyName}
              onChange={(e) => setForm({ ...form, companyName: e.target.value })}
              className="input-field"
              required
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase text-navy">
              Currency Code
            </label>
            <input
              value={form.currency}
              onChange={(e) => setForm({ ...form, currency: e.target.value.toUpperCase() })}
              className="input-field"
              required
            />
          </div>
          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs font-semibold uppercase text-navy">
              Tagline
            </label>
            <input
              value={form.tagline}
              onChange={(e) => setForm({ ...form, tagline: e.target.value })}
              className="input-field"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase text-navy">
              Contact Email
            </label>
            <input
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="input-field"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase text-navy">
              Contact Phone
            </label>
            <input
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className="input-field"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs font-semibold uppercase text-navy">
              Office Address
            </label>
            <input
              value={form.officeAddress}
              onChange={(e) => setForm({ ...form, officeAddress: e.target.value })}
              className="input-field"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase text-navy">
              Business Hours
            </label>
            <input
              value={form.businessHours}
              onChange={(e) => setForm({ ...form, businessHours: e.target.value })}
              className="input-field"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase text-navy">
                Tax (%)
              </label>
              <input
                type="number"
                min={0}
                max={50}
                value={form.taxPercentage}
                onChange={(e) => setForm({ ...form, taxPercentage: Number(e.target.value) })}
                className="input-field"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase text-navy">
                Advance (%)
              </label>
              <input
                type="number"
                min={10}
                max={100}
                value={form.advancePaymentPercentage}
                onChange={(e) =>
                  setForm({ ...form, advancePaymentPercentage: Number(e.target.value) })
                }
                className="input-field"
              />
            </div>
          </div>
        </div>

        <div className="border-t border-borderLight pt-5 space-y-4">
          <h2 className="font-display text-base font-semibold text-navy">SEO & Social Links</h2>
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase text-navy">
              Default Meta Title
            </label>
            <input
              value={form.metaTitle}
              onChange={(e) => setForm({ ...form, metaTitle: e.target.value })}
              className="input-field"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase text-navy">
              Default Meta Description
            </label>
            <textarea
              rows={2}
              value={form.metaDescription}
              onChange={(e) => setForm({ ...form, metaDescription: e.target.value })}
              className="input-field"
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            <input
              placeholder="Instagram URL"
              value={form.instagram}
              onChange={(e) => setForm({ ...form, instagram: e.target.value })}
              className="input-field"
            />
            <input
              placeholder="Facebook URL"
              value={form.facebook}
              onChange={(e) => setForm({ ...form, facebook: e.target.value })}
              className="input-field"
            />
            <input
              placeholder="LinkedIn URL"
              value={form.linkedin}
              onChange={(e) => setForm({ ...form, linkedin: e.target.value })}
              className="input-field"
            />
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold uppercase text-navy">
            Footer Summary
          </label>
          <textarea
            rows={2}
            value={form.footerContent}
            onChange={(e) => setForm({ ...form, footerContent: e.target.value })}
            className="input-field"
          />
        </div>

        <button type="submit" disabled={saving} className="btn-primary">
          <Save className="h-4 w-4" />
          {saving ? 'Saving Settings...' : 'Save Website Settings'}
        </button>
      </form>
    </div>
  );
};
