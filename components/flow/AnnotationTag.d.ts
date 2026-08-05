export interface AnnotationTagProps {
  /** Tag text */
  label: string;
  /** Semantic tone incl. `highlight` for the signature lime callout */
  tone?: 'neutral' | 'primary' | 'success' | 'danger' | 'category' | 'highlight';
  /** Render only the colored dot (no pill/background), for inline use next to text */
  dotOnly?: boolean;
}
