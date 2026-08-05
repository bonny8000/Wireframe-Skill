import React from 'react';

export function FlowCanvas({ children, theme = 'light', density = 'comfortable', locale = 'zh-TW', direction = 'horizontal', showGrid = false, title, subtitle, variant = 'formal', style }) {
  const grid = showGrid ? {
    backgroundImage: 'radial-gradient(var(--bg-canvas-dot) 1px, transparent 1px)',
    backgroundSize: '20px 20px',
  } : {};
  return (
    <section className={`flowcraft-responsive ${variant === 'formal' ? 'flowcraft-formal-flow' : ''}`} data-theme={theme} data-density={density} data-locale={locale} data-direction={direction} data-flow-variant={variant} style={{
      minHeight: 'var(--flow-canvas-min-height)', padding: 'var(--space-6)', borderRadius: 'var(--radius-lg)',
      backgroundColor: 'var(--bg-canvas)', color: 'var(--text-primary)', fontFamily: 'var(--font-diagram)',
      border: '1px solid var(--border-default)', overflow: 'auto', boxSizing: 'border-box', ...grid, ...style,
    }}>
      {title && (variant === 'formal' ? <header className="flowcraft-section-title">{title}</header> : <div style={{ fontSize: 'var(--text-h2)', fontWeight: 700 }}>{title}</div>)}
      {subtitle && <div style={{ marginTop: 6, color: 'var(--text-secondary)', fontSize: 'var(--text-body-sm)' }}>{subtitle}</div>}
      <div style={{ marginTop: title || subtitle ? 'var(--space-5)' : 0 }}>{children}</div>
    </section>
  );
}
