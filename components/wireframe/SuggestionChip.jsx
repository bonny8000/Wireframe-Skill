import React from 'react';

/**
 * SuggestionChip — a question the assistant offers so the user does not have to
 * compose one. Stacked and left-aligned above the composer, styled as an
 * assistant-side affordance rather than a button.
 */
export function SuggestionChip({ children, onClick }) {
  const Tag = onClick ? 'button' : 'span';
  return <Tag type={onClick ? 'button' : undefined} onClick={onClick} className="flowcraft-wire-chip" style={onClick ? { border: 0, cursor: 'pointer' } : undefined}>{children}</Tag>;
}
