import React from 'react';

/**
 * DeviceFrame — a schematic (not photorealistic) device bezel for showing a
 * wireframe screen in context: mobile, tablet, or a Mac desktop window.
 */
export function DeviceFrame({ variant = 'mobile', children, width }) {
  if (variant === 'mac' || variant === 'desktop') {
    return (
      <div style={{
        width: width || 520, borderRadius: 'var(--radius-md)', overflow: 'hidden',
        background: 'var(--surface-card)', border: '1px solid var(--border-strong)', boxShadow: 'var(--shadow-elevated)',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '10px 12px', background: 'var(--surface-sunken)', borderBottom: '1px solid var(--border-default)' }}>
          <span style={{ width: 9, height: 9, borderRadius: '50%', background: 'var(--border-strong)' }} />
          <span style={{ width: 9, height: 9, borderRadius: '50%', background: 'var(--border-strong)' }} />
          <span style={{ width: 9, height: 9, borderRadius: '50%', background: 'var(--border-strong)' }} />
          <div style={{ flex: 1, marginLeft: 8, height: 18, borderRadius: 'var(--radius-sm)', background: 'var(--wire-block)' }} />
        </div>
        <div style={{ background: 'var(--bg-canvas)' }}>{children}</div>
      </div>
    );
  }

  const isTablet = variant === 'tablet';
  const w = width || (isTablet ? 360 : 240);
  const bezelPad = isTablet ? 6 : 5;
  const cornerR = isTablet ? 22 : 28;
  return (
    <div style={{
      width: w, borderRadius: cornerR,
      background: 'var(--frame-bezel)', padding: bezelPad, boxShadow: 'var(--shadow-elevated)',
      position: 'relative', boxSizing: 'border-box',
    }}>
      {!isTablet && (<>
        <div style={{ position: 'absolute', left: -2, top: w * 0.22, width: 2, height: w * 0.05, background: 'var(--frame-bezel-detail)', borderRadius: '2px 0 0 2px' }} />
        <div style={{ position: 'absolute', left: -2, top: w * 0.32, width: 2, height: w * 0.11, background: 'var(--frame-bezel-detail)', borderRadius: '2px 0 0 2px' }} />
        <div style={{ position: 'absolute', left: -2, top: w * 0.46, width: 2, height: w * 0.11, background: 'var(--frame-bezel-detail)', borderRadius: '2px 0 0 2px' }} />
        <div style={{ position: 'absolute', right: -2, top: w * 0.26, width: 2, height: w * 0.14, background: 'var(--frame-bezel-detail)', borderRadius: '0 2px 2px 0' }} />
      </>)}
      <div style={{
        borderRadius: cornerR - bezelPad, overflow: 'hidden', background: 'var(--bg-canvas)', position: 'relative',
        width: '100%', boxSizing: 'border-box',
      }}>
        <div style={{
          position: 'absolute', top: 9, left: '50%', transform: 'translateX(-50%)',
          width: isTablet ? 40 : 52, height: 14, borderRadius: 'var(--radius-pill)', background: 'var(--frame-bezel)', zIndex: 2,
        }} />
        <div style={{ paddingTop: 26, paddingBottom: 28, paddingLeft: 2, paddingRight: 2, boxSizing: 'border-box' }}>{children}</div>
        <div style={{
          position: 'absolute', bottom: 8, left: '50%', transform: 'translateX(-50%)',
          width: isTablet ? 110 : 90, height: 4, borderRadius: 'var(--radius-pill)', background: 'var(--text-tertiary)', opacity: 0.55,
        }} />
      </div>
    </div>
  );
}
