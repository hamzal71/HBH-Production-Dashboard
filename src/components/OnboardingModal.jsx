import { useState } from 'react';
import { useAppContext } from '../context/AppContext';

export default function OnboardingModal() {
  const { updateSettings } = useAppContext();
  const [form, setForm] = useState({
    teamName: '',
    supervisorName: '',
    segment: '',
    productionLineName: '',
    shiftSelection: 'Morning Shift (نهاري)',
    shiftHours: 10,
    carryOverProducts: 0,
    breakHour: 5,
    breakDuration: 20,
  });
  const [error, setError] = useState('');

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
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950 p-4">
      <div className="w-full max-w-lg animate-slideUp">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-indigo-600/20 border border-indigo-500/30 mb-4">
            <svg className="w-8 h-8 text-indigo-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6A2.25 2.25 0 016 3.75h2.25A2.25 2.25 0 0110.5 6v2.25a2.25 2.25 0 01-2.25 2.25H6a2.25 2.25 0 01-2.25-2.25V6zM3.75 15.75A2.25 2.25 0 016 13.5h2.25a2.25 2.25 0 012.25 2.25V18a2.25 2.25 0 01-2.25 2.25H6A2.25 2.25 0 013.75 18v-2.25zM13.5 6a2.25 2.25 0 012.25-2.25H18A2.25 2.25 0 0120.25 6v2.25A2.25 2.25 0 0118 10.5h-2.25a2.25 2.25 0 01-2.25-2.25V6zM13.5 15.75a2.25 2.25 0 012.25-2.25H18a2.25 2.25 0 012.25 2.25V18A2.25 2.25 0 0118 20.25h-2.25A2.25 2.25 0 0113.5 18v-2.25z" />
            </svg>
          </div>
          <h1 className="text-2xl font-bold text-white">HBH Production Dashboard</h1>
          <p className="text-slate-400 mt-2">Configure your production line to get started</p>
        </div>

        <form onSubmit={handleSubmit} className="card p-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="label-text">Team Name</label>
              <input name="teamName" value={form.teamName} onChange={handleChange} className="input-field" placeholder="e.g. Alpha Team" />
            </div>
            <div>
              <label className="label-text">Supervisor Name</label>
              <input name="supervisorName" value={form.supervisorName} onChange={handleChange} className="input-field" placeholder="e.g. John Smith" />
            </div>
            <div>
              <label className="label-text">Segment</label>
              <input name="segment" value={form.segment} onChange={handleChange} className="input-field" placeholder="e.g. Assembly" />
            </div>
            <div>
              <label className="label-text">Production Line Name</label>
              <input name="productionLineName" value={form.productionLineName} onChange={handleChange} className="input-field" placeholder="e.g. Line A" />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="label-text">Shift</label>
              <select name="shiftSelection" value={form.shiftSelection} onChange={handleChange} className="input-field">
                <option value="Morning Shift (نهاري)">Morning Shift (نهاري)</option>
                <option value="Evening Shift (مسائي)">Evening Shift (مسائي)</option>
                <option value="Night Shift (ليلي)">Night Shift (ليلي)</option>
              </select>
            </div>
            <div>
              <label className="label-text">Total Shift Hours</label>
              <input type="number" name="shiftHours" value={form.shiftHours} onChange={handleChange} className="input-field" min={1} max={24} step={1} />
            </div>
            <div>
              <label className="label-text">Carry-over Products</label>
              <input type="number" name="carryOverProducts" value={form.carryOverProducts} onChange={handleChange} className="input-field" min={0} step={1} />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="label-text">Break Hour</label>
              <select name="breakHour" value={form.breakHour} onChange={handleChange} className="input-field">
                {Array.from({ length: form.shiftHours || 10 }, (_, i) => (
                  <option key={i + 1} value={i + 1}>Hour {i + 1}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="label-text">Break Duration (minutes)</label>
              <input type="number" name="breakDuration" value={form.breakDuration} onChange={handleChange} className="input-field" min={5} max={60} step={5} />
            </div>
          </div>

          {error && (
            <div className="p-3 bg-rose-500/10 border border-rose-500/30 rounded-lg text-rose-400 text-sm animate-fadeIn">
              {error}
            </div>
          )}

          <button type="submit" className="btn-primary w-full">
            Initialize Dashboard
          </button>
        </form>
      </div>
    </div>
  );
}
