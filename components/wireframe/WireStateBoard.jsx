import React from 'react';

/**
 * WireStateBoard — a row of wireframe states read left to right, the wireframe
 * counterpart to a formal flow canvas.
 *
 * Every required state is shown directly on the board. Hiding states behind
 * tabs or a state switcher makes a reviewer compare from memory, which is the
 * one thing a wireframe review exists to avoid.
 */
export function WireStateBoard({ children, label = 'Wireframe states' }) {
  return <section className="flowcraft-wire-board" aria-label={label}>{children}</section>;
}

/**
 * WireState — one labelled state: the flow node it came from, the frame, and
 * the specification rail beside it.
 *
 * `outcome` is `happy` or `fail`. A fail mode is outlined in black rather than
 * the blue of the happy path, so a reviewer can see at a glance which states
 * are the flow working and which are the flow refusing.
 */
export function WireState({ label, outcome = 'happy', sourceNodeId, children, annotations }) {
  return (
    <article className="flowcraft-wire-state" data-source-node-id={sourceNodeId}>
      <header className="flowcraft-wire-state-label" data-outcome={outcome}>{label}</header>
      <div className="flowcraft-wire-state-body">
        {children}
        {annotations}
      </div>
    </article>
  );
}
