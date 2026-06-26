import React, { createContext, useContext, useState, useEffect } from 'react';
import { dbService, seedDatabase } from '../services/db';

const SettingsContext = createContext();

export const useSettings = () => useContext(SettingsContext);

export const SettingsProvider = ({ children }) => {
  const [settings, setSettings] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadSettings = async () => {
    try {
      // Run database seeding check first
      await seedDatabase();
      
      // Load settings
      const data = await dbService.getSettings();
      setSettings(data);
    } catch (error) {
      console.error("Failed to load settings:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSettings();
  }, []);

  const refreshSettings = async () => {
    const data = await dbService.getSettings();
    setSettings(data);
    return data;
  };

  const updateShopSettings = async (newSettings) => {
    setLoading(true);
    try {
      const updated = await dbService.saveSettings(newSettings);
      setSettings(updated);
      return updated;
    } catch (error) {
      console.error("Failed to update shop settings:", error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const value = {
    settings,
    loading,
    refreshSettings,
    updateShopSettings
  };

  return (
    <SettingsContext.Provider value={value}>
      {!loading && children}
    </SettingsContext.Provider>
  );
};
