export interface DeviceFrameProps {
  /** 'mac' and 'desktop' are the same window-chrome frame */
  variant?: 'mobile' | 'tablet' | 'desktop' | 'mac';
  children?: React.ReactNode;
  /** Overrides the default width per variant (mobile 240, tablet 360, mac 520) */
  width?: number;
}
