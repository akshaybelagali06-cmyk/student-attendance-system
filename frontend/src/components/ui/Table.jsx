import React from 'react';
import Spinner from './Spinner';

const Table = ({
  headers,
  children,
  isLoading = false,
  isEmpty = false,
  emptyMessage = 'No data available',
  className = '',
}) => {
  return (
    <div className={`w-full overflow-x-auto rounded-xl border border-[var(--border)] bg-white/30 dark:bg-slate-900/10 backdrop-blur-md ${className}`}>
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="border-b border-[var(--border)] bg-slate-50/50 dark:bg-slate-900/30">
            {headers.map((h, i) => (
              <th
                key={i}
                className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]"
              >
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-[var(--border)]">
          {isLoading ? (
            <tr>
              <td colSpan={headers.length} className="px-6 py-12 text-center">
                <div className="flex justify-center items-center">
                  <Spinner size="md" className="border-indigo-500" />
                </div>
              </td>
            </tr>
          ) : isEmpty ? (
            <tr>
              <td
                colSpan={headers.length}
                className="px-6 py-12 text-center text-sm text-[var(--text-secondary)] font-medium"
              >
                {emptyMessage}
              </td>
            </tr>
          ) : (
            children
          )}
        </tbody>
      </table>
    </div>
  );
};

export default Table;
