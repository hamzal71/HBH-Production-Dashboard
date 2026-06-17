import { useMemo } from 'react';
import { useAppContext } from '../context/AppContext';

function Card({ label, value, icon, color, subtitle }) {
  const colorMap = {
    indigo: 'from-indigo-500/20 to-indigo-600/5 border-indigo-500/20 text-indigo-400',
    emerald: 'from-emerald-500/20 to-emerald-600/5 border-emerald-500/20 text-emerald-400',
    amber: 'from-amber-500/20 to-amber-600/5 border-amber-500/20 text-amber-400',
    rose: 'from-rose-500/20 to-rose-600/5 border-rose-500/20 text-rose-400',
  };

  return (
    <div className={`card card-hover p-5 bg-gradient-to-br ${colorMap[color] || colorMap.indigo}`}>
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-slate-400">{label}</p>
          <p className="text-2xl font-bold text-white mt-1 tabular-nums">{value}</p>
          {subtitle && <p className="text-xs text-slate-500 mt-1">{subtitle}</p>}
        </div>
        <div className={`p-2.5 rounded-lg bg-${color || 'indigo'}-500/10 border border-${color || 'indigo'}-500/20`}>
          {icon}
        </div>
      </div>
    </div>
  );
}

export default function MetricCards() {
  const { hourlyLogs, settings } = useAppContext();
  const carryOver = Number(settings?.carryOverProducts) || 0;

  const metrics = useMemo(() => {
    if (hourlyLogs.length === 0) {
      return {
        totalOutput: '—',
        totalDefects: '—',
      };
    }

    let totalOutput = 0;
    for (let i = 0; i < hourlyLogs.length; i++) {
      const log = hourlyLogs[i];
      const prevLog = i > 0 ? hourlyLogs[i - 1] : null;
      let delta = log.actualOutput - (prevLog?.actualOutput || 0);
      if (log.hourNumber === 1) delta -= carryOver;
      totalOutput += delta;
    }
    const totalDefects = hourlyLogs.reduce((s, l) => s + l.defectiveProducts, 0);

    return {
      totalOutput: totalOutput.toLocaleString(),
      totalDefects: totalDefects.toLocaleString(),
    };
  }, [hourlyLogs, carryOver]);

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
      <Card
        label="Total Output"
        value={metrics.totalOutput}
        color="indigo"
        icon={
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 013 19.875v-6.75zM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V8.625zM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V4.125z" />
          </svg>
        }
      />
      <Card
        label="Total Defects"
        value={metrics.totalDefects}
        subtitle={hourlyLogs.length > 0 ? `Across ${hourlyLogs.length} logged hours` : undefined}
        color="rose"
        icon={
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z" />
          </svg>
        }
      />
    </div>
  );
}
