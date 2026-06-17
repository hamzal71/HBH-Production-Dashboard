import { useState, useCallback } from 'react';
import { useAppContext } from '../context/AppContext';
import OnboardingModal from './OnboardingModal';
import Header from './Header';
import MetricCards from './MetricCards';
import DashboardTable from './DashboardTable';
import SettingsModal from './SettingsModal';
import HourlyPopup from './HourlyPopup';
import Calculator from './Calculator';
import ConfirmModal from './ConfirmModal';

export default function Dashboard() {
  const { settings, resetAll } = useAppContext();
  const [showCalculator, setShowCalculator] = useState(false);
  const [showConfirmReset, setShowConfirmReset] = useState(false);

  const handleToggleCalculator = useCallback(() => setShowCalculator(prev => !prev), []);

  const handleOpenReset = useCallback(() => setShowConfirmReset(true), []);

  const handleConfirmReset = useCallback(() => {
    resetAll();
    setShowConfirmReset(false);
  }, [resetAll]);

  const handleCancelReset = useCallback(() => setShowConfirmReset(false), []);

  if (!settings) {
    return <OnboardingModal />;
  }

  return (
    <div className="min-h-screen bg-slate-950">
      <Header onToggleCalculator={handleToggleCalculator} onOpenReset={handleOpenReset} />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-6 animate-fadeIn">
        <MetricCards />
        <DashboardTable />
      </main>
      <HourlyPopup />
      <SettingsModal />
      {showCalculator && <Calculator onClose={() => setShowCalculator(false)} />}
      {showConfirmReset && (
        <ConfirmModal
          title="Reset All Data"
          message="This will permanently delete all settings and logged data. You will be returned to the onboarding screen. This action cannot be undone."
          confirmLabel="Reset Everything"
          onConfirm={handleConfirmReset}
          onCancel={handleCancelReset}
        />
      )}
    </div>
  );
}
