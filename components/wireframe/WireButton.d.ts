export interface WireButtonProps {
  /** Real label text; omit for a blank mid-fi placeholder bar */
  label?: string;
  /** 'primary' calls this out as the key touchpoint in the wireframe */
  tone?: 'neutral' | 'primary';
  /** Fill the parent's width */
  full?: boolean;
  onClick?: () => void;
}
