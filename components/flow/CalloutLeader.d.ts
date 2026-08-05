export interface CalloutLeaderProps {
  /** Matches the SpecCallout kind it points to, for color consistency */
  tone?: 'content' | 'interaction' | 'note';
  length?: number;
  dashed?: boolean;
}
