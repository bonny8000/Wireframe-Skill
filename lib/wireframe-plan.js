const SURFACES = {
  'host-page': { name: 'Host website', frame: 'BrowserFrame' },
  'side-panel': { name: 'Side panel', frame: 'SidePanel' },
  'modal-or-inline-error': { name: 'Error presentation', frame: 'WireModal or inline state' },
  // Not a surface this wireframe draws. A handoff hands the context to screens
  // that already exist and are owned by another flow; naming it keeps the exit
  // visible without inventing states for it.
  'downstream-journey': { name: 'Existing downstream journey', frame: 'Out of scope — existing screens' },
};

// A surface is either named by the state's own component hint, or it is a guess
// carried over from where the user already was. Both are useful; conflating
// them is not, because a guess presented as a decision is exactly what a
// wireframe review is supposed to catch. The distinction is recorded so it can
// be reviewed rather than silently absorbed.
function surfaceFor(touchpoint, previous = 'host-page') {
  const hint = touchpoint.suggestedComponent || '';
  // A blocked state is an absence on the surface the user was already looking
  // at, so continuity is the correct answer rather than a fallback.
  if (touchpoint.type === 'blocked-state') return { surface: previous, surfaceConfidence: 'continues-previous' };
  if (/downstream|out of scope/i.test(hint)) return { surface: 'downstream-journey', surfaceConfidence: 'derived' };
  if (/BrowserFrame|SelectionHighlight|FloatingTrigger/.test(hint)) return { surface: 'host-page', surfaceConfidence: 'derived' };
  // Only components that are actually part of a panel put a state in one.
  // `WireInput` used to be on this list, which sent every form field in every
  // product into a side panel it did not have.
  if (/SidePanel|ChatPanel|MessageBubble/.test(hint)) return { surface: 'side-panel', surfaceConfidence: 'derived' };
  // Plain wire primitives are page furniture; they say nothing about which
  // surface they sit on, so continuity is the honest answer.
  if (/^Wire[A-Za-z]+( \+ Wire[A-Za-z]+)*$/.test(hint.trim())) return { surface: previous, surfaceConfidence: 'continues-previous' };
  if (/Modal/.test(hint)) return { surface: 'modal-or-inline-error', surfaceConfidence: 'derived' };
  return { surface: previous, surfaceConfidence: 'assumed' };
}

export function createWireframePlan(flowDocument) {
  const mapping = flowDocument.wireframeMapping;
  if (!mapping) throw new Error('Flow document has no wireframeMapping. Compile it with createWireframeMapping first.');
  return {
    version: '1.0', source: mapping.source,
    flows: mapping.flows.map(flow => {
      const surfaces = new Map();
      let currentSurface = 'host-page';
      // `sequence` is the reviewable artifact: the states in the order the flow
      // reaches them. `surfaces` is a grouping of the same states for build
      // planning, and each state keeps its `step` so the grouped view can still
      // be read in flow order.
      const sequence = flow.touchpoints.map((touchpoint, index) => {
        const { surface, surfaceConfidence } = surfaceFor(touchpoint, currentSurface);
        currentSurface = surface;
        return {
          step: index + 1, id: touchpoint.id, sourceNodeId: touchpoint.sourceNodeId, label: touchpoint.label,
          type: touchpoint.type, surface, surfaceConfidence, component: touchpoint.suggestedComponent,
          confidence: 'suggested', requiresDesignReview: true,
        };
      });
      for (const state of sequence) {
        if (!surfaces.has(state.surface)) surfaces.set(state.surface, { id: state.surface, ...SURFACES[state.surface], states: [] });
        surfaces.get(state.surface).states.push(state);
      }
      const ordered = [...surfaces.values()];
      const transitions = [];
      for (let index = 1; index < flow.touchpoints.length; index += 1) {
        transitions.push({ from: flow.touchpoints[index-1].id, to: flow.touchpoints[index].id, trigger: flow.touchpoints[index-1].type === 'interaction' ? 'user action' : 'system feedback', requiresReview: true });
      }
      return { flowId: flow.flowId, title: flow.title, sequence, surfaces: ordered, transitions, excludedBackgroundBehavior: flow.backgroundNodes, qualityGate: [...flow.qualityGate, 'A designer confirms where one screen ends and another begins', 'All required states are shown directly in review output rather than hidden behind tabs', 'Contextual actions are anchored to the content that triggered them', 'A stable edge is reserved for later side-panel expansion', 'Loading, empty, error, and success states are represented when applicable'] };
    }),
  };
}

export function auditWireframePlan(plan) {
  const findings = [];
  for (const flow of plan.flows) {
    if (!flow.surfaces.length) findings.push({ severity: 'error', flowId: flow.flowId, message: 'No user-visible surfaces were inferred.' });
    for (const surface of flow.surfaces) {
      if (!surface.states.length) findings.push({ severity: 'error', flowId: flow.flowId, surfaceId: surface.id, message: 'Surface has no states.' });
      for (const state of surface.states) {
        if (!state.component) findings.push({ severity: 'warning', flowId: flow.flowId, stateId: state.id, message: 'No component suggestion.' });
      }
    }
    if (flow.excludedBackgroundBehavior.some(node => /顯示|開啟|回答|錯誤/.test(node.label))) findings.push({ severity: 'warning', flowId: flow.flowId, message: 'Some background nodes may contain visible UI feedback; review lane classification.' });
    // Nothing in an assumed state's own description named a surface — it was
    // placed where the user happened to be. A designer has to confirm it.
    for (const state of flow.sequence || []) {
      if (state.surfaceConfidence === 'assumed') findings.push({ severity: 'warning', flowId: flow.flowId, stateId: state.id, message: `"${state.label}" was assumed to stay on ${state.surface}; confirm which surface it belongs to.` });
    }
  }
  return { valid: !findings.some(item => item.severity === 'error'), findings };
}
