function surfaceFor(touchpoint, previous = 'host-page') {
  const hint = touchpoint.suggestedComponent || '';
  if (/BrowserFrame|SelectionHighlight|FloatingTrigger/.test(hint)) return 'host-page';
  if (/SidePanel|ChatPanel|MessageBubble|WireInput/.test(hint)) return 'assistant-panel';
  if (/Modal/.test(hint)) return 'modal-or-inline-error';
  return previous;
}

export function createWireframePlan(flowDocument) {
  const mapping = flowDocument.wireframeMapping;
  if (!mapping) throw new Error('Flow document has no wireframeMapping. Compile it with createWireframeMapping first.');
  return {
    version: '1.0', source: mapping.source,
    flows: mapping.flows.map(flow => {
      const surfaces = new Map();
      let currentSurface = 'host-page';
      for (const touchpoint of flow.touchpoints) {
        currentSurface = surfaceFor(touchpoint, currentSurface);
        if (!surfaces.has(currentSurface)) surfaces.set(currentSurface, { id: currentSurface, name: currentSurface === 'host-page' ? 'Host website' : currentSurface === 'assistant-panel' ? 'AI assistant panel' : 'Error presentation', frame: currentSurface === 'host-page' ? 'BrowserFrame' : currentSurface === 'assistant-panel' ? 'SidePanel + ChatPanel' : 'WireModal or inline state', states: [] });
        surfaces.get(currentSurface).states.push({ id: touchpoint.id, sourceNodeId: touchpoint.sourceNodeId, label: touchpoint.label, type: touchpoint.type, component: touchpoint.suggestedComponent, confidence: 'suggested', requiresDesignReview: true });
      }
      const ordered = [...surfaces.values()];
      const transitions = [];
      for (let index = 1; index < flow.touchpoints.length; index += 1) {
        transitions.push({ from: flow.touchpoints[index-1].id, to: flow.touchpoints[index].id, trigger: flow.touchpoints[index-1].type === 'interaction' ? 'user action' : 'system feedback', requiresReview: true });
      }
      return { flowId: flow.flowId, title: flow.title, surfaces: ordered, transitions, excludedBackgroundBehavior: flow.backgroundNodes, qualityGate: [...flow.qualityGate, 'A designer confirms where one screen ends and another begins', 'All required states are shown directly in review output rather than hidden behind tabs', 'Contextual actions are anchored to the content that triggered them', 'A stable edge is reserved for later assistant-panel expansion', 'Loading, empty, error, and success states are represented when applicable'] };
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
  }
  return { valid: !findings.some(item => item.severity === 'error'), findings };
}
