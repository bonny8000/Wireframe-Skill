import React from 'react';

/**
 * FloatingTrigger — the contextual control that appears once a selection is
 * judged valid.
 *
 * Two states, one anchor. Collapsed it is a 13px dot at the upper-right of the
 * selection: small on purpose, because it must not cover the text the user just
 * chose to read. Expanded it becomes the joined actions, growing from that same
 * corner so the control never relocates between states — which is also what
 * lets Flow 1 hand off to Explain and Ask without moving.
 *
 * `anchor` is the selection rectangle the trigger belongs to. Positioning it
 * against the selection rather than the frame is the whole point: a contextual
 * action that is not anchored to its content is just a toolbar.
 */
export function FloatingTrigger({ anchor, expanded = false, actions = ['解釋這段', '快速提問'], label = 'Selection trigger', actionWidth = 58 }) {
  if (!anchor) return null;
  const right = anchor.x + anchor.width;
  if (!expanded) return <span className="flowcraft-wire-trigger" role="img" aria-label={label} style={{ left: right - 4, top: anchor.y - 13 }}/>;
  return (
    <span className="flowcraft-wire-trigger-actions" role="group" aria-label={label} style={{ left: right - actions.length * actionWidth, top: anchor.y - 34 }}>
      {actions.map(action => <span key={action} style={{ width: actionWidth }}>{action}</span>)}
    </span>
  );
}
