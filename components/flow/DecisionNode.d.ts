export interface DecisionNodeProps {
  /** The question/branch text, e.g. "Different customer type?" */
  label: string;
  /** Tint tone for the pill */
  tone?: 'neutral' | 'primary' | 'category';
  /** Pill width in px */
  width?: number;
}
