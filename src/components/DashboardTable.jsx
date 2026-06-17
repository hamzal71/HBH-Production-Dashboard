import { useMemo } from 'react';
import { useAppContext } from '../context/AppContext';

const COL_HEADERS = [
  { key: 'hour', label: 'Hour', className: 'sticky left-0 z-10 bg-slate-800/95 min-w-[60px]' },
  { key: 'workers', label: 'Workers', className: 'min-w-[72px]' },
  { key: 'workTime', label: 'W.Time', className: 'min-w-[68px]' },
  { key: 'productIds', label: 'Product IDs', className: 'min-w-[120px]' },
  { key: 'factor', label: 'Factor', className: 'min-w-[64px]' },
  { key: 'cycleTime', label: 'Cycle T.', className: 'min-w-[72px]' },
  { key: 'target', label: 'Target', className: 'min-w-[72px]' },
  { key: 'actual', label: 'Actual', className: 'min-w-[72px]' },
  { key: 'delta', label: 'Hourly Δ', className: 'min-w-[80px]' },
  { key: 'defects', label: 'Defects', className: 'min-w-[72px]' },
  { key: 'efficiency', label: 'Efficiency', className: 'min-w-[88px]' },
  { key: 'reason', label: 'Reason', className: 'min-w-[140px]' },
  { key: 'actions', label: 'Actions', className: 'min-w-[100px]' },
];

export default function DashboardTable() {
  const { hourlyLogs, SHIFT_LENGTH, startEdit, deleteLog, settings } = useAppContext();
  const carryOver = Number(settings?.carryOverProducts) || 0;

  const lastLoggedHour = useMemo(() => {
    if (hourlyLogs.length === 0) return null;
    return Math.max(...hourlyLogs.map(l => l.hourNumber));
  }, [hourlyLogs]);

  const tableData = useMemo(() => {
    const data = [];
    for (let h = 1; h <= SHIFT_LENGTH; h++) {
      const log = hourlyLogs.find(l => l.hourNumber === h);
      const prevLog = hourlyLogs.find(l => l.hourNumber === h - 1);
      let delta = log ? (prevLog ? log.actualOutput - prevLog.actualOutput : log.actualOutput) : null;
      if (delta !== null && h === 1) delta -= carryOver;
      data.push({ hour: h, log, delta });
    }
    return data;
  }, [hourlyLogs, SHIFT_LENGTH, carryOver]);

  const allLogged = hourlyLogs.length === SHIFT_LENGTH;

  if (hourlyLogs.length === 0) {
    return (
      <div className="card p-12 text-center">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-slate-700/50 mb-4">
          <svg className="w-8 h-8 text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />
          </svg>
        </div>
        <h3 className="text-lg font-medium text-slate-300 mb-1">No Hours Logged Yet</h3>
        <p className="text-sm text-slate-500">Click "Log Hour 1" in the header to begin tracking production.</p>
      </div>
    );
  }

  return (
    <div className="card overflow-hidden">
      <div className="px-5 py-4 border-b border-slate-700/50 flex items-center justify-between">
        <h3 className="text-sm font-semibold text-white uppercase tracking-wider">Hourly Production Log</h3>
        {allLogged && (
          <span className="text-xs text-emerald-400 bg-emerald-500/10 px-2 py-1 rounded-full border border-emerald-500/20">
            All hours recorded
          </span>
        )}
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-slate-700/50">
              {COL_HEADERS.map(col => (
                <th key={col.key} className={`px-3 py-3 text-left text-xs font-medium text-slate-400 uppercase tracking-wider ${col.className}`}>
                  {col.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-700/30">
            {tableData.map(row => {
              const { hour, log } = row;
              const isLogged = !!log;

              return (
                <tr
                  key={hour}
                  className={`transition-colors duration-150 ${
                    isLogged
                      ? 'hover:bg-slate-700/20'
                      : hour <= hourlyLogs[hourlyLogs.length - 1]?.hourNumber
                        ? 'bg-slate-800/30 opacity-60'
                        : 'bg-slate-800/10 opacity-40'
                  } ${!isLogged ? 'border-dashed border-slate-700/20' : ''}`}
                >
                  <td className={`px-3 py-3 font-medium text-white sticky left-0 z-10 bg-inherit ${COL_HEADERS[0].className.replace('sticky left-0 z-10 ', '')}`}>
                    <div className="flex items-center gap-2">
                      <span className={`w-6 h-6 rounded-md flex items-center justify-center text-xs font-bold ${
                        isLogged ? 'bg-indigo-500/20 text-indigo-400' : 'bg-slate-700/40 text-slate-500'
                      }`}>
                        {hour}
                      </span>
                      {!isLogged && <span className="text-slate-600 text-xs">—</span>}
                    </div>
                  </td>
                  <td className="px-3 py-3 text-slate-300">{isLogged ? log.workers : '—'}</td>
                  <td className="px-3 py-3 text-slate-300">{isLogged ? log.workTime : '—'}</td>
                  <td className="px-3 py-3">
                    {isLogged && log.productIds?.length > 0 ? (
                      <div className="flex flex-wrap gap-1">
                        {log.productIds.map((pid, i) => (
                          <span key={i} className="px-1.5 py-0.5 bg-indigo-500/10 text-indigo-400 text-xs rounded border border-indigo-500/20">
                            {pid}
                          </span>
                        ))}
                      </div>
                    ) : (
                      <span className="text-slate-600">—</span>
                    )}
                  </td>
                  <td className="px-3 py-3 text-slate-300">{isLogged ? log.factor.toFixed(1) : '—'}</td>
                  <td className="px-3 py-3 text-slate-300">{isLogged ? log.lineCycleTime : '—'}</td>
                  <td className="px-3 py-3 text-slate-300 tabular-nums">{isLogged ? log.target.toFixed(0) : '—'}</td>
                  <td className="px-3 py-3 font-medium tabular-nums text-slate-200">
                    {isLogged ? log.actualOutput.toLocaleString() : '—'}
                  </td>
                  <td className={`px-3 py-3 font-medium tabular-nums ${
                    row.delta !== null
                      ? row.delta > 0
                        ? 'text-emerald-400'
                        : row.delta < 0
                          ? 'text-rose-400'
                          : 'text-slate-400'
                      : 'text-slate-600'
                  }`}>
                    {row.delta !== null
                      ? (row.delta > 0 ? '+' : '') + row.delta.toLocaleString()
                      : '—'}
                  </td>
                  <td className="px-3 py-3 text-slate-300">{isLogged ? log.defectiveProducts : '—'}</td>
                  <td className={`px-3 py-3 tabular-nums font-medium ${
                    isLogged
                      ? log.efficiency <= 1.5
                        ? 'text-emerald-400'
                        : log.efficiency <= 3
                          ? 'text-amber-400'
                          : 'text-rose-400'
                      : 'text-slate-600'
                  }`}>
                    {isLogged ? log.efficiency.toFixed(2) : '—'}
                  </td>
                  <td className="px-3 py-3 text-slate-400 max-w-[140px] truncate" title={isLogged ? log.reasonForShortfall : ''}>
                    {isLogged && log.reasonForShortfall ? log.reasonForShortfall : <span className="text-slate-600">—</span>}
                  </td>
                  <td className="px-3 py-3">
                    {isLogged ? (
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => startEdit(hour)}
                          className="p-1.5 rounded-md bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-400 transition-colors"
                          title="Edit"
                        >
                          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0115.75 21H5.25A2.25 2.25 0 013 18.75V8.25A2.25 2.25 0 015.25 6H10" />
                          </svg>
                        </button>
                        {hour === lastLoggedHour && (
                          <button
                            onClick={() => deleteLog(hour)}
                            className="p-1.5 rounded-md bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 transition-colors"
                            title="Delete"
                          >
                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                              <path strokeLinecap="round" strokeLinejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" />
                            </svg>
                          </button>
                        )}
                      </div>
                    ) : (
                      <span className="text-slate-600">—</span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
