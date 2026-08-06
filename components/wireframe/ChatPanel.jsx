import React from 'react';
import { SuggestionChip } from './SuggestionChip.jsx';

const SEND_GLYPH = <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M1 15 15 8 1 1l3 7z"/></svg>;

/**
 * ChatPanel — the expanded assistant, docked to the edge the collapsed rail
 * reserves. The host page keeps exactly the pixels it had while collapsed, so a
 * selection trigger does not move when the panel opens.
 *
 * `context` is the selection the assistant is answering about, echoed inside
 * the composer. Keeping it visible is what makes Context something a user can
 * see — and, when `contextLost` is set, something they can see they have lost,
 * rather than invisible state the system silently drops.
 */
export function ChatPanel({ title = 'AI Assistant', context, contextLost = false, contextLabel = 'From your selection →', suggestions = [], children, placeholder = '有什麼想問的嗎？', composer = true, onSuggestion }) {
  return (
    <aside className="flowcraft-wire-panel" aria-label="AI assistant panel">
      <header className="flowcraft-wire-panel-header">{title}</header>
      <div className="flowcraft-wire-panel-body">
        {children}
        <span className="flowcraft-wire-panel-spacer" />
        {suggestions.length > 0 && <div className="flowcraft-wire-suggestions">
          {suggestions.map((item, index) => <SuggestionChip key={index} onClick={onSuggestion && (() => onSuggestion(item))}>{item}</SuggestionChip>)}
        </div>}
        {composer && <div className="flowcraft-wire-composer" data-context={contextLost ? 'lost' : 'held'}>
          <span className="flowcraft-wire-context">{contextLabel}</span>
          <span className="flowcraft-wire-context-value">{context}</span>
          <span className="flowcraft-wire-placeholder">{placeholder}</span>
          <span className="flowcraft-wire-send">{SEND_GLYPH}</span>
        </div>}
      </div>
    </aside>
  );
}
