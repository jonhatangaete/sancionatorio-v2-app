// app/context/ConfigContext.tsx
'use client';

import React, { createContext, useContext } from 'react';

interface Config {
  API_BASE_URL: string | undefined;
}

const ConfigContext = createContext<Config | null>(null);

export function ConfigProvider({ 
  children, 
  apiBaseUrl 
}: { 
  children: React.ReactNode; 
  apiBaseUrl: string;
}) {
  
  const config: Config = {
    API_BASE_URL: apiBaseUrl
  };

  return (
    <ConfigContext.Provider value={config}>
      {children}
    </ConfigContext.Provider>
  );
}

export function useConfig() {
  const context = useContext(ConfigContext);
  if (!context) {
    throw new Error('useConfig must be used within a ConfigProvider');
  }
  return context;
}