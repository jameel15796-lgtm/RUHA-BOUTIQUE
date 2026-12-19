import React, { createContext, useContext, useEffect, useState } from 'react';

export interface PublicContactConfig {
  email: string | null;
  whatsapp: string | null;
  phone: string | null;
  instagramUrl: string | null;
  emailDeliveryConfigured: boolean;
  loaded: boolean;
}

const DEFAULT_CONFIG: PublicContactConfig = {
  email: null,
  whatsapp: null,
  phone: null,
  instagramUrl: null,
  emailDeliveryConfigured: false,
  loaded: false,
};

const SiteConfigContext = createContext<PublicContactConfig>(DEFAULT_CONFIG);

export function SiteConfigProvider({ children }: { children: React.ReactNode }) {
  const [config, setConfig] = useState<PublicContactConfig>(DEFAULT_CONFIG);

  useEffect(() => {
    let active = true;
    fetch('/api/config')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active || !data) {
          if (active) setConfig((prev) => ({ ...prev, loaded: true }));
          return;
        }
        setConfig({
          email: data.email || null,
          whatsapp: data.whatsapp || null,
          phone: data.phone || null,
          instagramUrl: data.instagramUrl || null,
          emailDeliveryConfigured: Boolean(data.emailDeliveryConfigured),
          loaded: true,
        });
      })
      .catch(() => {
        if (active) setConfig((prev) => ({ ...prev, loaded: true }));
      });
    return () => {
      active = false;
    };
  }, []);

  return <SiteConfigContext.Provider value={config}>{children}</SiteConfigContext.Provider>;
}

export function useSiteConfig() {
  return useContext(SiteConfigContext);
}
