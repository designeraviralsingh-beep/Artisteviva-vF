"use client";
import { useState, useEffect, useCallback } from 'react';
import { subscribeLiveSync } from '@/lib/liveSync';

export interface PublicContactSettings {
  contactEmail: string;
  whatsappNumber: string;
  defaultWhatsappMessage: string;
  whatsappUrl: string;
}

const DEFAULT_SETTINGS: PublicContactSettings = {
  contactEmail: 'contact@artisteviva.com',
  whatsappNumber: '+91 98765 43210',
  defaultWhatsappMessage: 'Hello Artiste Viva, I would like to inquire about a custom handmade art commission.',
  whatsappUrl: 'https://wa.me/919876543210?text=Hello%20Artiste%20Viva%2C%20I%20would%20like%20to%20inquire%20about%20a%20custom%20handmade%20art%20commission.',
};

export function useContactSettings() {
  const [settings, setSettings] = useState<PublicContactSettings>(DEFAULT_SETTINGS);
  const [loading, setLoading] = useState<boolean>(true);

  const fetchSettings = useCallback(() => {
    fetch('/api/public/contact-settings', { cache: 'no-store' })
      .then((res) => res.json())
      .then((data) => {
        if (data.success && data.settings) {
          setSettings(data.settings);
        }
      })
      .catch(() => {
        // Keep defaults on failure
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  useEffect(() => {
    fetchSettings();
    return subscribeLiveSync(['contact_settings', 'all'], fetchSettings);
  }, [fetchSettings]);

  const getWhatsAppLink = useCallback(
    (customMessage?: string) => {
      const cleanDigits = (settings.whatsappNumber || '').replace(/[^\d]/g, '');
      const message = customMessage !== undefined ? customMessage : settings.defaultWhatsappMessage;
      if (!cleanDigits) return '#';
      const encoded = encodeURIComponent(message);
      return `https://wa.me/${cleanDigits}${encoded ? `?text=${encoded}` : ''}`;
    },
    [settings.whatsappNumber, settings.defaultWhatsappMessage]
  );

  return {
    settings,
    loading,
    getWhatsAppLink,
    refresh: fetchSettings,
  };
}
