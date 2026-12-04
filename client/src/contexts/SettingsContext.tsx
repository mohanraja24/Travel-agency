import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { api } from '../services/api';
import { WebsiteSettings } from '../types';

const DEFAULT_SETTINGS: WebsiteSettings = {
  companyName: 'Aurelia Voyages',
  tagline: 'Discover the World. Create Memories That Last Forever.',
  email: 'concierge@aureliavoyages.com',
  phone: '98132 63928',
  whatsapp: '98132 63928',
  officeAddress: '450 Lexington Avenue, Suite 1800, New York, NY 10017',
  businessHours: 'Mon – Sat: 9:00 AM – 7:00 PM EST',
  coordinates: { lat: 40.7532, lng: -73.9746 },
  socialLinks: {
    instagram: 'https://instagram.com',
    facebook: 'https://facebook.com',
    twitter: 'https://x.com',
    linkedin: 'https://linkedin.com',
  },
  heroBanners: [],
  seo: {
    metaTitle: 'Aurelia Voyages — Bespoke Travel & Curated Tours',
    metaDescription:
      'Explore breathtaking destinations, discover unforgettable experiences, and plan your perfect journey with our trusted travel experts.',
  },
  footerContent:
    'Crafting thoughtful, seamless, and deeply personal journeys across the globe since 2012.',
  currency: 'USD',
  taxPercentage: 5,
  advancePaymentPercentage: 30,
};

interface SettingsContextValue {
  settings: WebsiteSettings;
  refreshSettings: () => Promise<void>;
}

const SettingsContext = createContext<SettingsContextValue>({
  settings: DEFAULT_SETTINGS,
  refreshSettings: async () => {},
});

export const SettingsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [settings, setSettings] = useState<WebsiteSettings>(DEFAULT_SETTINGS);

  const refreshSettings = useCallback(async () => {
    try {
      const res = await api.get('/settings', { params: { _t: Date.now() } });
      if (res.data?.data) {
        setSettings(res.data.data);
      }
    } catch {
      // Keep default settings if server unreachable on initial boot
    }
  }, []);

  useEffect(() => {
    refreshSettings();
  }, [refreshSettings]);

  return (
    <SettingsContext.Provider value={{ settings, refreshSettings }}>
      {children}
    </SettingsContext.Provider>
  );
};

export const useSettings = () => useContext(SettingsContext);
