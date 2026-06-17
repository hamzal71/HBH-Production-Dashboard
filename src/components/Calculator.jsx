import { useState, useCallback } from 'react';

function safeEvaluate(expr) {
  const sanitized = expr.replace(/\s/g, '').replace(/×/g, '*').replace(/÷/g, '/');
  if (!/^[\d+\-*/().]+$/.test(sanitized)) throw new Error('Invalid expression');
  const fn = new Function('return (' + sanitized + ')');
  const result = fn();
  if (typeof result !== 'number' || !isFinite(result)) throw new Error('Invalid result');
  return result;
}

const BTN_LAYOUT = [
  ['C', '⌫', '(', ')'],
  ['7', '8', '9', '÷'],
  ['4', '5', '6', '×'],
  ['1', '2', '3', '-'],
  ['0', '.', '=', '+'],
];

const isOperator = (v) => ['÷', '×', '-', '+'].includes(v);
const isParen = (v) => ['(', ')'].includes(v);

export default function Calculator({ onClose }) {
  const [display, setDisplay] = useState('0');
  const [expression, setExpression] = useState('');
  const [error, setError] = useState('');

  const handleButton = useCallback((value) => {
    setError('');

    if (value === 'C') {
      setDisplay('0');
      setExpression('');
      return;
    }

    if (value === '⌫') {
      setExpression((prev) => {
        const next = prev.slice(0, -1);
        setDisplay(next || '0');
        return next;
      });
      return;
    }

    if (value === '=') {
      try {
        const result = safeEvaluate(expression);
        setDisplay(String(result));
        setExpression(String(result));
      } catch (e) {
        setError('Error');
      }
      return;
    }

    setExpression((prev) => {
      const next = prev + value;
      try {
        const result = safeEvaluate(next);
        setDisplay(String(result));
      } catch {
        setDisplay(next);
      }
      return next;
    });
  }, [expression]);

  return (
    <div className="fixed right-4 bottom-4 z-40 animate-slideUp" style={{ width: '280px' }}>
      <div className="card p-4 border-slate-600/50 shadow-2xl shadow-slate-900/60">
        <div className="flex items-center justify-between mb-3">
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Calculator</span>
          <button onClick={onClose} className="text-slate-500 hover:text-slate-300 transition-colors p-0.5">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
        <div className="bg-slate-900/80 rounded-lg p-3 mb-3 text-right border border-slate-700/30 min-h-[68px] flex flex-col justify-end">
          <div className="text-xs text-slate-500 truncate min-h-[16px] select-all">
            {expression || '\u00A0'}
          </div>
          <div className={`text-2xl font-bold tabular-nums truncate ${error ? 'text-rose-400' : 'text-white'}`}>
            {error || display}
          </div>
        </div>
        <div className="grid grid-cols-4 gap-1.5">
          {BTN_LAYOUT.flat().map((btn) => (
            <button
              key={btn}
              onClick={() => handleButton(btn)}
              className={`p-3 rounded-lg text-sm font-medium transition-all duration-150 active:scale-95 ${
                btn === '='
                  ? 'bg-indigo-600 hover:bg-indigo-500 text-white'
                  : btn === 'C'
                    ? 'bg-rose-600/20 hover:bg-rose-600/30 text-rose-400'
                    : isOperator(btn)
                      ? 'bg-slate-700 hover:bg-slate-600 text-amber-400'
                      : isParen(btn)
                        ? 'bg-slate-700/40 hover:bg-slate-600/40 text-slate-300'
                        : 'bg-slate-800 hover:bg-slate-700 text-slate-100'
              }`}
            >
              {btn}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
