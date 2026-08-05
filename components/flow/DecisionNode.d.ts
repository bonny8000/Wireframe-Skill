export interface DecisionNodeProps {
  /** The question/branch text, e.g. "Different customer type?" */
  label: string;
  /** Semantic tone; formal decisions normally remain neutral */
  tone?: 'neutral' | 'primary' | 'category';
  /** Diamond size or legacy pill width in px */
  width?: number;
  /** Formal flows use a diamond; pill remains available for legacy output */
  shape?: 'diamond' | 'pill';
}
