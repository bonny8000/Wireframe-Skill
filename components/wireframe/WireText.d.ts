export interface WireTextProps {
  /** Number of gray lines to render */
  lines?: number;
  /** Width (%) of the final, shorter line */
  lastLineWidth?: number;
  /** 'heading' renders taller, darker bars for a title placeholder */
  size?: 'body' | 'heading';
}
