import { useState, useEffect } from 'react';
import { useAppContext } from '../context/AppContext';

export default function SettingsModal() {
  const { settings, updateSettings, showSettings, closeSettingsModal } = useAppContext();
  const [form, setForm] = useState({ ...settings });
  const [error, setError] = useState('');

  useEffect(() => {
    if (settings) setForm({ ...settings });
  }, [settings]);

  if (!showSettings || !settings) return null;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
    if (error) setError('');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.teamName.trim() || !form.supervisorName.trim() || !form.segment.trim() || !form.productionLineName.trim() || !form.shiftSelection) {
      setError('Please fill in all required fields.');
      return;
    }
    updateSettings({
      ...form,
      teamName: form.teamName.trim(),
      supervisorName: form.supervisorName.trim(),
      segment: form.segment.trim(),
      productionLineName: form.productionLineName.trim(),
      shiftSelection: form.shiftSelection,
      shiftHours: Number(form.shiftHours),
      carryOverProducts: Number(form.carryOverProducts),
      breakHour: Number(form.breakHour),
      breakDuration: Number(form.breakDuration),
    });
    closeSettingsModal();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm animate-fadeIn" onClick={closeSettingsModal}>
      <div className="w-full max-w-lg mx-4 animate-scaleIn" onClick={e => e.stopPropagation()}>
        <div className="card p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-semibold text-white">Settings</h2>
            <button onClick={closeSettingsModal} className="p-1 hover:bg-slate-700/50 rounded-lg transition-colors">
              <svg className="w-5 h-5 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="label-text">Team Name</label>
                <input name="teamName" value={form.teamName || ''} onChange={handleChange} className="input-field" />
              </div>
              <div>
                <label className="label-text">Supervisor Name</label>
                <input name="supervisorName" value={form.supervisorName || ''} onChange={handleChange} className="input-field" />
              </div>
              <div>
                <label className="label-text">Segment</label>
                <input name="segment" value={form.segment || ''} onChange={handleChange} className="input-field" />
              </div>
              <div>
                <label className="label-text">Production Line Name</label>
                <input name="productionLineName" value={form.productionLineName || ''} onChange={handleChange} className="input-field" />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="label-text">Shift</label>
                <select name="shiftSelection" value={form.shiftSelection || 'Morning Shift (نهاري)'} onChange={handleChange} className="input-field">
                  <option value="Morning Shift (نهاري)">Morning Shift (نهاري)</option>
                  <option value="Evening Shift (مسائي)">Evening Shift (مسائي)</option>
                  <option value="Night Shift (ليلي)">Night Shift (ليلي)</option>
                </select>
              </div>
              <div>
                <label className="label-text">Total Shift Hours</label>
                <input type="number" name="shiftHours" value={form.shiftHours || 10} onChange={handleChange} className="input-field" min={1} max={24} step={1} />
              </div>
              <div>
                <label className="label-text">Carry-over Products</label>
                <input type="number" name="carryOverProducts" value={form.carryOverProducts ?? 0} onChange={handleChange} className="input-field" min={0} step={1} />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="label-text">Break Hour</label>
                <select name="breakHour" value={form.breakHour || 5} onChange={handleChange} className="input-field">
                  {Array.from({ length: form.shiftHours || 10 }, (_, i) => (
                    <option key={i + 1} value={i + 1}>Hour {i + 1}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="label-text">Break Duration (minutes)</label>
                <input type="number" name="breakDuration" value={form.breakDuration || 20} onChange={handleChange} className="input-field" min={5} max={60} step={5} />
              </div>
            </div>

            {error && (
              <div className="p-3 bg-rose-500/10 border border-rose-500/30 rounded-lg text-rose-400 text-sm animate-fadeIn">
                {error}
              </div>
            )}

            <div className="flex gap-3 pt-2">
              <button type="button" onClick={closeSettingsModal} className="btn-secondary flex-1">Cancel</button>
              <button type="submit" className="btn-primary flex-1">Save Changes</button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
