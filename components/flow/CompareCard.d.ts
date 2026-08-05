export interface CompareCardItem {
  text: string;
  /** true renders a green check, false a red cross */
  positive: boolean;
}

export interface CompareCardProps {
  title: string;
  /** Small pill next to the title, e.g. the method name */
  badgeLabel?: string;
  badgeTone?: 'neutral' | 'primary' | 'success';
  items?: CompareCardItem[];
  width?: number;
}
