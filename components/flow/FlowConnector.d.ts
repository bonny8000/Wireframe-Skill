export interface FlowConnectorProps {
  /** Direction of the arrow */
  orientation?: 'horizontal' | 'vertical';
  /** Semantic tone driving the line/arrowhead color */
  tone?: 'neutral' | 'primary' | 'success' | 'danger' | 'category';
  /** Dashed line for a conditional/inferred path vs a solid confirmed one */
  dashed?: boolean;
  /** Dashed route that returns to the exact action or state that can be retried */
  recovery?: boolean;
  /** Small caption riding above (horizontal) or beside (vertical) the line */
  label?: string;
  /** Line length in px */
  length?: number;
}
