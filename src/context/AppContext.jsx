import { createContext, useContext, useState, useCallback, useMemo } from 'react';
import { useLocalStorage } from '../hooks/useLocalStorage';

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [settings, setSettings] = useLocalStorage('hbh-settings', null);
  const [hourlyLogs, setHourlyLogs] = useLocalStorage('hbh-logs', []);
  const [currentHour, setCurrentHour] = useLocalStorage('hbh-current-hour', 1);
  const [showSettings, setShowSettings] = useState(false);
  const [showHourlyPopup, setShowHourlyPopup] = useState(false);
  const [editingHour, setEditingHour] = useState(null);
  const shiftLength = settings?.shiftHours || 10;

  const updateSettings = useCallback((newSettings) => {
    setSettings(newSettings);
    setCurrentHour(1);
    setHourlyLogs([]);
  }, [setSettings, setCurrentHour, setHourlyLogs]);

  const addLog = useCallback((logEntry) => {
    setHourlyLogs((prev) => {
      const idx = prev.findIndex(l => l.hourNumber === logEntry.hourNumber);
      if (idx >= 0) {
        const updated = [...prev];
        updated[idx] = logEntry;
        return updated;
      }
      return [...prev, logEntry].sort((a, b) => a.hourNumber - b.hourNumber);
    });
  }, [setHourlyLogs]);

  const advanceHour = useCallback(() => {
    setCurrentHour((prev) => Math.min(prev + 1, shiftLength + 1));
  }, [setCurrentHour, shiftLength]);

  const getLastLogValues = useCallback(() => {
    if (hourlyLogs.length === 0) {
      return {
        workers: '',
        workTime: 60,
        productIds: [],
        factor: 1.0,
        lineCycleTime: '',
      };
    }
    const last = hourlyLogs[hourlyLogs.length - 1];
    return {
      workers: last.workers,
      workTime: last.workTime,
      productIds: [...(last.productIds || [])],
      factor: last.factor,
      lineCycleTime: last.lineCycleTime,
    };
  }, [hourlyLogs]);

  const getPreFilledReason = useCallback((hourNumber) => {
    if (hourNumber === 1) return '5-minute meeting';
    if (settings && hourNumber === Number(settings.breakHour)) {
      return `Break ${settings.breakDuration} minutes`;
    }
    if (hourNumber === shiftLength) return '5 minutes 5S';
    return '';
  }, [settings, shiftLength]);

  const openHourlyPopup = useCallback(() => {
    setEditingHour(null);
    setShowHourlyPopup(true);
  }, []);
  const closeHourlyPopup = useCallback(() => setShowHourlyPopup(false), []);
  const openSettingsModal = useCallback(() => setShowSettings(true), []);
  const closeSettingsModal = useCallback(() => setShowSettings(false), []);

  const startEdit = useCallback((hourNumber) => {
    setEditingHour(hourNumber);
    setShowHourlyPopup(true);
  }, []);

  const deleteLog = useCallback((hourNumber) => {
    setHourlyLogs(prev => prev.filter(l => l.hourNumber !== hourNumber));
    setCurrentHour(prev => Math.min(prev, hourNumber));
  }, [setHourlyLogs, setCurrentHour]);

  const resetAll = useCallback(() => {
    setSettings(null);
    setHourlyLogs([]);
    setCurrentHour(1);
  }, [setSettings, setHourlyLogs, setCurrentHour]);

  const value = useMemo(() => ({
    settings,
    hourlyLogs,
    currentHour,
    showSettings,
    showHourlyPopup,
    shiftLength,
    SHIFT_LENGTH: shiftLength,
    updateSettings,
    addLog,
    advanceHour,
    getLastLogValues,
    getPreFilledReason,
    openHourlyPopup,
    closeHourlyPopup,
    openSettingsModal,
    closeSettingsModal,
    editingHour,
    startEdit,
    deleteLog,
    resetAll,
  }), [
    settings,
    hourlyLogs,
    currentHour,
    showSettings,
    showHourlyPopup,
    shiftLength,
    editingHour,
    updateSettings,
    addLog,
    advanceHour,
    getLastLogValues,
    getPreFilledReason,
    openHourlyPopup,
    closeHourlyPopup,
    openSettingsModal,
    closeSettingsModal,
    startEdit,
    deleteLog,
    resetAll,
  ]);

  return (
    <AppContext.Provider value={value}>
      {children}
    </AppContext.Provider>
  );
}

export function useAppContext() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useAppContext must be used within AppProvider');
  return ctx;
}
