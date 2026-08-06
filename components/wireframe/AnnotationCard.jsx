import React from 'react';

const CHIPS = {
  interaction: 'Interaction',
  content: 'Content',
  note: 'UX Note',
};

/**
 * AnnotationCard — one unit of UX specification attached to a wireframe state.
 *
 * The chip is not decoration: it says who has to act on the note. `interaction`
 * describes behaviour design and engineering must build, `content` is a request
 * to whoever owns the copy, and `note` records why a decision was made so the
 * next person does not undo it. A note with no kind is a note nobody owns, so
 * `kind` has no neutral default.
 */
export function AnnotationCard({ kind = 'note', label, children, width }) {
  return (
    <article className="flowcraft-annotation-card" data-kind={kind} style={width ? { width } : undefined}>
      <span className="flowcraft-annotation-chip">{label || CHIPS[kind] || CHIPS.note}</span>
      <div>{children}</div>
    </article>
  );
}

/**
 * AnnotationRail — the column of specification cards beside a wireframe state.
 * Keeping notes in a rail rather than floating them over the frame is what lets
 * the frame stay a clean picture of the interface.
 */
export function AnnotationRail({ children, width }) {
  return <div className="flowcraft-annotation-rail" style={width ? { width } : undefined}>{children}</div>;
}
