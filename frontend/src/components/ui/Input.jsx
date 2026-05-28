import React from 'react';

const Input = ({
  label,
  type = 'text',
  name,
  value,
  onChange,
  placeholder,
  error,
  required = false,
  className = '',
  icon,
  options, // For select dropdowns
  ...props
}) => {
  const isSelect = type === 'select';
  
  const inputStyles = `w-full px-4 py-2.5 rounded-xl border border-[var(--border)] bg-white/50 dark:bg-slate-950/20 text-[var(--text-primary)] placeholder-[var(--text-secondary)] focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all ${
    error ? 'border-red-500 focus:border-red-500 focus:ring-red-500/20' : ''
  } ${icon ? 'pl-11' : ''}`;

  return (
    <div className={`flex flex-col space-y-1.5 w-full ${className}`}>
      {label && (
        <label className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
          {label} {required && <span className="text-red-500">*</span>}
        </label>
      )}
      <div className="relative">
        {icon && (
          <div className="absolute inset-y-0 left-0 flex items-center pl-4 pointer-events-none text-[var(--text-secondary)]">
            {icon}
          </div>
        )}
        {isSelect ? (
          <select
            name={name}
            value={value}
            onChange={onChange}
            className={inputStyles}
            {...props}
          >
            {options?.map((opt) => (
              <option key={opt.value} value={opt.value} className="bg-[var(--bg-sidebar)] text-[var(--text-primary)]">
                {opt.label}
              </option>
            ))}
          </select>
        ) : (
          <input
            type={type}
            name={name}
            value={value}
            onChange={onChange}
            placeholder={placeholder}
            className={inputStyles}
            {...props}
          />
        )}
      </div>
      {error && <span className="text-xs text-red-500 font-medium">{error}</span>}
    </div>
  );
};

export default Input;
