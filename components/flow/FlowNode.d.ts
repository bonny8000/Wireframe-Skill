export interface FlowNodeProps {
  /** Step number or short marker shown in the badge, e.g. 1 or "A" */
  index?: string | number;
  /** Primary label text */
  label: string;
  /** Optional secondary description shown below a divider */
  sublabel?: string;
  /** Semantic tone driving the badge/ring color */
  tone?: 'neutral' | 'primary' | 'success' | 'danger' | 'category';
  /** 'card' for a step in the flow; 'solid' for a filled terminal start/end node */
  variant?: 'card' | 'solid';
  /** Highlights the card as the currently active step */
  active?: boolean;
  /** Card width in px */
  width?: number;
}
