import React from 'react';

/** A framed title that establishes the scope of one formal flow section. */
export function FlowSectionHeader({ children, label, style }) {
  return <header className="flowcraft-section-title" style={style}>{children ?? label}</header>;
}
