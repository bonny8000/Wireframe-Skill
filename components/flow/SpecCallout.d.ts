export interface SpecCalloutProps {
  /** Preset annotation category; each has its own color and default label */
  kind?: 'content' | 'interaction' | 'note';
  /** Overrides the preset label text (e.g. a custom category) */
  label?: string;
  /** The note/description body */
  children?: React.ReactNode;
  /** Renders as a slim color bar instead of the full card, for tight layouts */
  collapsed?: boolean;
  width?: number;
}
