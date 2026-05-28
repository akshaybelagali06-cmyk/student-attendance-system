import React from 'react';

const Card = ({
  children,
  title,
  subtitle,
  headerAction,
  className = '',
  hoverable = false,
  ...props
}) => {
  return (
    <div
      className={`glass rounded-2xl p-6 shadow-sm ${
        hoverable ? 'glass-hover hover:shadow-md hover:-translate-y-0.5' : ''
      } transition-all duration-300 ${className}`}
      {...props}
    >
      {(title || subtitle || headerAction) && (
        <div className="flex items-center justify-between mb-6 pb-4 border-b border-[var(--border)]">
          <div>
            {title && (
              <h3 className="text-base font-bold text-[var(--text-primary)]">
                {title}
              </h3>
            )}
            {subtitle && (
              <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                {subtitle}
              </p>
            )}
          </div>
          {headerAction && <div>{headerAction}</div>}
        </div>
      )}
      <div>{children}</div>
    </div>
  );
};

export default Card;
