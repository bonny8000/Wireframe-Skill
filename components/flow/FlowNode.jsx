import React from 'react';

const TONES = {
  neutral: { badgeBg: 'var(--surface-sunken)', badgeFg: 'var(--text-secondary)', ring: 'var(--border-strong)' },
  primary: { badgeBg: 'var(--accent-primary)', badgeFg: 'var(--text-on-accent)', ring: 'var(--accent-primary)' },
  success: { badgeBg: 'var(--accent-success)', badgeFg: 'var(--text-on-accent)', ring: 'var(--accent-success)' },
  danger: { badgeBg: 'var(--accent-danger)', badgeFg: 'var(--text-on-accent)', ring: 'var(--accent-danger)' },
  category: { badgeBg: 'var(--accent-category)', badgeFg: 'var(--text-on-accent)', ring: 'var(--accent-category)' },
};

/**
 * FlowNode — a single step in a user-flow diagram: a numbered/labelled card
 * that can sit in the default state or be called out as the active,
 * success, or failure path. Use `variant="solid"` for terminal start/end
 * nodes (filled block, no numbered badge).
 */
export function FlowNode({
  index,
  label,
  sublabel,
  tone = 'neutral',
  variant = 'card',
  active = false,
  width = 240,
  wrap = true,
  role,
  visualStyle = 'formal',
}) {
  const t = TONES[tone] || TONES.neutral;

  if (visualStyle === 'formal' && variant !== 'solid') {
    return <div className="flowcraft-formal-node" data-tone={tone} data-role={role} style={{ width, flexShrink: 0 }}>
      <span>{label}</span>
      {sublabel && <small style={{ display: 'block', marginTop: 4, fontWeight: 400 }}>{sublabel}</small>}
    </div>;
  }

  if (variant === 'solid') {
    return (
      <div style={{
        width,
        flexShrink: 0,
        padding: 'var(--space-4) var(--space-5)',
        borderRadius: 'var(--radius-md)',
        background: t.badgeBg,
        color: t.badgeFg,
        fontFamily: 'var(--font-body)',
        fontSize: 'var(--text-body-lg)',
        fontWeight: 600,
        boxShadow: 'var(--shadow-card)',
      }}>
        <div>{label}</div>
        {sublabel && <div style={{ fontSize: 'var(--text-body-sm)', fontWeight: 400, opacity: 0.8, marginTop: 4, whiteSpace: wrap ? 'normal' : 'nowrap', overflow: 'hidden', textOverflow: wrap ? undefined : 'ellipsis' }}>{sublabel}</div>}
      </div>
    );
  }

  return (
    <div style={{
      width,
      flexShrink: 0,
      padding: 'var(--space-4)',
      borderRadius: 'var(--radius-md)',
      background: 'var(--surface-card)',
      border: `1px solid ${active ? t.ring : 'var(--border-default)'}`,
      boxShadow: active ? `0 0 0 3px ${t.badgeBg}22, var(--shadow-card)` : 'var(--shadow-card)',
      fontFamily: 'var(--font-body)',
    }}>
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 'var(--space-3)' }}>
        {index !== undefined && (
          <span style={{
            display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
            width: 22, height: 22, borderRadius: 'var(--radius-pill)', flexShrink: 0,
            background: t.badgeBg, color: t.badgeFg,
            fontSize: 12, fontWeight: 700, fontFamily: 'var(--font-body)',
          }}>{index}</span>
        )}
        <span style={{ fontSize: 'var(--text-body-lg)', fontWeight: 600, color: 'var(--text-primary)', whiteSpace: wrap ? 'normal' : 'nowrap', overflow: 'hidden', textOverflow: wrap ? undefined : 'ellipsis', lineHeight: 'var(--leading-tight)' }}>{label}</span>
      </div>
      {sublabel && (
        <>
          <div style={{ height: 1, background: 'var(--border-default)', margin: 'var(--space-3) 0' }} />
          <div style={{ fontSize: 'var(--text-body-sm)', color: 'var(--text-secondary)' }}>{sublabel}</div>
        </>
      )}
    </div>
  );
}
