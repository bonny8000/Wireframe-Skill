export interface WireBlockProps {
  shape?: 'rect' | 'rounded' | 'circle';
  /** Darker fill for emphasis (e.g. a hero image vs a thumbnail) */
  strong?: boolean;
  /** Aspect ratio; 'full' fills the parent's height instead */
  aspect?: 'square' | 'wide' | 'tall' | 'full';
  style?: React.CSSProperties;
}
