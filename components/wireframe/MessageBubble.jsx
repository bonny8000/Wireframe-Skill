import React from 'react';

/**
 * MessageBubble — one turn in the assistant conversation.
 *
 * Both roles are neutral gray. A wireframe's only saturated colour is the
 * selection, and an assistant answer tinted with a brand accent would compete
 * with the thing the answer is about.
 *
 * `verify` renders the 查證步驟 of a limited-evidence answer. It is separated
 * from the answer rather than appended to it: run together, what was confirmed
 * and what still needs checking read as equally certain, which is the exact
 * failure a grounded-answer flow exists to prevent.
 */
export function MessageBubble({ children, role = 'assistant', verify, verifyLabel = '查證步驟' }) {
  return (
    <div className="flowcraft-wire-message" data-role={role}>
      {role !== 'user' && <span className="flowcraft-wire-avatar" />}
      <div className="flowcraft-wire-bubble">
        {children}
        {verify?.length > 0 && <>
          <p className="flowcraft-wire-verify-title">{verifyLabel}</p>
          <ol className="flowcraft-wire-verify">{verify.map((step, index) => <li key={index}>{step}</li>)}</ol>
        </>}
      </div>
    </div>
  );
}
