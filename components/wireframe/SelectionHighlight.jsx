import React from 'react';

/**
 * SelectionHighlight — the text the user actually picked.
 *
 * This is the one saturated fill allowed inside a wireframe frame. Everything
 * else stays gray precisely so this reads as the subject of the flow rather
 * than as styling.
 *
 * Inline usage wraps real text. Positioned usage (`rect`) overlays a wireframe
 * text bar and bleeds slightly past it, so the selection looks like a range a
 * user dragged rather than a component someone designed.
 */
export function SelectionHighlight({ children, active = true, rect }) {
  if (rect) {
    const { x, y, width, height, bleedX = 3, bleedY = 5 } = rect;
    return <span className="flowcraft-wire-selection" aria-hidden="true" style={{
      left: x - bleedX, top: y - bleedY,
      width: width + bleedX * 2, height: height + bleedY * 2,
      display: active ? 'block' : 'none',
    }}/>;
  }
  return <mark className="flowcraft-wire-selection" style={{
    position: 'static', display: 'inline', padding: '1px 2px', color: 'inherit',
    background: active ? undefined : 'transparent', border: active ? undefined : 0,
  }}>{children}</mark>;
}
