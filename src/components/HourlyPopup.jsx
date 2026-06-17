import { useState, useEffect, useCallback } from 'react';
import { useAppContext } from '../context/AppContext';

function TagInput({ tags, onChange }) {
  const [input, setInput] = useState('');

  const addTag = useCallback((val) => {
    const trimmed = val.trim();
    if (trimmed && !tags.includes(trimmed)) {
      onChange([...tags, trimmed]);
    }
    setInput('');
  }, [tags, onChange]);

  const removeTag = useCallback((tag) => {
    onChange(tags.filter(t => t !== tag));
  }, [tags, onChange]);

  return (
    <div>
      <div className="flex flex-wrap gap-1.5 mb-1.5 min-h-[28px]">
        {tags.map((tag, i) => (
          <span key={i} className="inline-flex items-center gap-1 px-2 py-0.5 bg-indigo-500/20 text-indigo-300 text-sm rounded-md border border-indigo-500/30">
            {tag}
            <button type="button" onClick={() => removeTag(tag)} className="text-indigo-400 hover:text-indigo-200 leading-none">&times;</button>
          </span>
        ))}
      </div>
      <input
        className="input-field"
        placeholder="Type Product ID and press Enter..."
        value={input}
        onChange={e => setInput(e.target.value)}
        onKeyDown={e => {
          if (e.key === 'Enter' || e.key === ',') {
            e.preventDefault();
            if (input.trim()) addTag(input);
          }
        }}
        onBlur={() => { if (input.trim()) addTag(input); }}
      />
    </div>
  );
}

export default function HourlyPopup() {
  const {
    showHourlyPopup, closeHourlyPopup,
    currentHour, SHIFT_LENGTH,
    hourlyLogs, addLog, advanceHour,
    getLastLogValues, getPreFilledReason,
    editingHour, settings,
  } = useAppContext();

  const isShiftComplete = currentHour > SHIFT_LENGTH;

  const [workers, setWorkers] = useState('');
  const [workTime, setWorkTime] = useState(60);
  const [productIds, setProductIds] = useState([]);
  const [factor, setFactor] = useState(1.0);
  const [lineCycleTime, setLineCycleTime] = useState('');
  const [actualOutput, setActualOutput] = useState('');
  const [defectiveProducts, setDefectiveProducts] = useState('');
  const [reason, setReason] = useState('');
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (!showHourlyPopup) return;
    if (editingHour) {
      const log = hourlyLogs.find(l => l.hourNumber === editingHour);
      if (log) {
        setWorkers(log.workers);
        setWorkTime(log.workTime);
        setProductIds([...log.productIds]);
        setFactor(log.factor);
        setLineCycleTime(log.lineCycleTime);
        setActualOutput(log.actualOutput);
        setDefectiveProducts(log.defectiveProducts);
        setReason(log.reasonForShortfall);
      }
    } else {
      if (isShiftComplete) return;
      const lastVals = getLastLogValues();
      setWorkers(lastVals.workers);
      setWorkTime(lastVals.workTime);
      setProductIds(lastVals.productIds || []);
      setFactor(lastVals.factor);
      setLineCycleTime(lastVals.lineCycleTime);
      setActualOutput('');
      setDefectiveProducts('');
      setReason(getPreFilledReason(currentHour));
    }
    setErrors({});
  }, [showHourlyPopup, editingHour, currentHour, isShiftComplete, getLastLogValues, getPreFilledReason, hourlyLogs]);

  const target = workTime && lineCycleTime && Number(lineCycleTime) > 0
    ? ((Number(workTime) * 60) / Number(lineCycleTime)).toFixed(1)
    : '—';

  const validate = () => {
    const errs = {};
    if (!workers || Number(workers) <= 0) errs.workers = 'Required';
    if (!workTime || Number(workTime) <= 0) errs.workTime = 'Required';
    if (productIds.length === 0) errs.productIds = 'At least one Product ID required';
    if (!factor || Number(factor) <= 0) errs.factor = 'Required';
    if (!lineCycleTime || Number(lineCycleTime) <= 0) errs.lineCycleTime = 'Required';
    if (actualOutput === '' || Number(actualOutput) < 0) errs.actualOutput = 'Required';
    if (defectiveProducts === '' || Number(defectiveProducts) < 0) errs.defectiveProducts = 'Required';
    return errs;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }

    const hourNumber = editingHour || currentHour;
    const carryOver = Number(settings?.carryOverProducts) || 0;
    const prevLog = hourlyLogs.find(l => l.hourNumber === hourNumber - 1);
    let hourlyDelta = Number(actualOutput) - (prevLog?.actualOutput || 0);
    if (hourNumber === 1) hourlyDelta -= carryOver;
    const eff = hourlyDelta > 0 ? (Number(workers) * Number(workTime)) / (Number(factor) * hourlyDelta) : 0;

    addLog({
      hourNumber,
      workers: Number(workers),
      workTime: Number(workTime),
      productIds,
      factor: Number(factor),
      lineCycleTime: Number(lineCycleTime),
      target: Number(target),
      actualOutput: Number(actualOutput),
      defectiveProducts: Number(defectiveProducts),
      reasonForShortfall: reason,
      efficiency: eff,
    });

    if (!editingHour) advanceHour();
    closeHourlyPopup();
  };

  if (!showHourlyPopup) return null;

  if (isShiftComplete) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm animate-fadeIn" onClick={closeHourlyPopup}>
        <div className="w-full max-w-md mx-4 animate-scaleIn" onClick={e => e.stopPropagation()}>
          <div className="card p-8 text-center">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-emerald-500/20 border border-emerald-500/30 mb-4">
              <svg className="w-8 h-8 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <h2 className="text-xl font-semibold text-white mb-2">Shift Complete</h2>
            <p className="text-slate-400 mb-6">All {SHIFT_LENGTH} hours have been logged.</p>
            <button onClick={closeHourlyPopup} className="btn-primary">Close</button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/60 backdrop-blur-sm animate-fadeIn py-8" onClick={closeHourlyPopup}>
      <div className="w-full max-w-2xl mx-4 my-auto animate-scaleIn" onClick={e => e.stopPropagation()}>
        <div className="card p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-lg font-semibold text-white">Hour {editingHour || currentHour} — {editingHour ? 'Edit Entry' : 'Log Entry'}</h2>
              <p className="text-sm text-slate-400 mt-0.5">Fill in the production data for this hour</p>
            </div>
            <button onClick={closeHourlyPopup} className="p-1 hover:bg-slate-700/50 rounded-lg transition-colors">
              <svg className="w-5 h-5 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="label-text">Number of Workers *</label>
                <input type="number" className={`input-field ${errors.workers ? 'ring-2 ring-rose-500/50 border-rose-500/50' : ''}`} value={workers} onChange={e => setWorkers(e.target.value)} min={0} step={1} placeholder="e.g. 5" />
                {errors.workers && <p className="text-rose-400 text-xs mt-1">{errors.workers}</p>}
              </div>
              <div>
                <label className="label-text">Work Time (min) *</label>
                <input type="number" className={`input-field ${errors.workTime ? 'ring-2 ring-rose-500/50 border-rose-500/50' : ''}`} value={workTime} onChange={e => setWorkTime(e.target.value)} min={0} max={60} step={0.5} placeholder="e.g. 55" />
                {errors.workTime && <p className="text-rose-400 text-xs mt-1">{errors.workTime}</p>}
              </div>
              <div>
                <label className="label-text">Factor *</label>
                <input type="number" className={`input-field ${errors.factor ? 'ring-2 ring-rose-500/50 border-rose-500/50' : ''}`} value={factor} onChange={e => setFactor(e.target.value)} min={0} step={0.1} placeholder="e.g. 1.0" />
                {errors.factor && <p className="text-rose-400 text-xs mt-1">{errors.factor}</p>}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="label-text">Line Cycle Time (sec) *</label>
                <input type="number" className={`input-field ${errors.lineCycleTime ? 'ring-2 ring-rose-500/50 border-rose-500/50' : ''}`} value={lineCycleTime} onChange={e => setLineCycleTime(e.target.value)} min={0} step={0.1} placeholder="e.g. 30" />
                {errors.lineCycleTime && <p className="text-rose-400 text-xs mt-1">{errors.lineCycleTime}</p>}
              </div>
              <div>
                <label className="label-text">Target (Hourly Capacity)</label>
                <div className="input-field bg-slate-800/40 text-slate-300 flex items-center h-[42px] select-none">
                  {target}
                </div>
              </div>
            </div>

            <div>
              <label className="label-text">Product IDs *</label>
              <TagInput tags={productIds} onChange={setProductIds} />
              {errors.productIds && <p className="text-rose-400 text-xs mt-1">{errors.productIds}</p>}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="label-text">Actual Hourly Output</label>
                <input type="number" className={`input-field ${errors.actualOutput ? 'ring-2 ring-rose-500/50 border-rose-500/50' : ''}`} value={actualOutput} onChange={e => setActualOutput(e.target.value)} min={0} step={1} placeholder="e.g. 100" />
                {errors.actualOutput && <p className="text-rose-400 text-xs mt-1">{errors.actualOutput}</p>}
              </div>
              <div>
                <label className="label-text">Defective Products</label>
                <input type="number" className={`input-field ${errors.defectiveProducts ? 'ring-2 ring-rose-500/50 border-rose-500/50' : ''}`} value={defectiveProducts} onChange={e => setDefectiveProducts(e.target.value)} min={0} step={1} placeholder="e.g. 2" />
                {errors.defectiveProducts && <p className="text-rose-400 text-xs mt-1">{errors.defectiveProducts}</p>}
              </div>
            </div>

            <div>
              <label className="label-text">Reason for Shortfall</label>
              <textarea className="input-field min-h-[80px] resize-y" value={reason} onChange={e => setReason(e.target.value)} placeholder="Optional — reason for not meeting target..." />
            </div>

            <div className="flex gap-3 pt-2">
              <button type="button" onClick={closeHourlyPopup} className="btn-secondary flex-1">Cancel</button>
              <button type="submit" className="btn-primary flex-1">{editingHour ? 'Update Hour' : 'Log Hour'} {editingHour || currentHour}</button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
