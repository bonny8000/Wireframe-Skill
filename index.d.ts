import type { CSSProperties, ReactNode } from 'react';
export type Tone = 'neutral' | 'primary' | 'success' | 'danger' | 'category';
export type Locale = 'zh-TW' | 'en' | 'bilingual';
export type Density = 'compact' | 'comfortable' | 'spacious';
export interface FlowNodeModel { id:string; label:string; lane:string; laneType:string; shape:string; kind:string; tone:string; visibleToUser:boolean; uiCandidate:boolean; }
export interface FlowEdgeModel { id:string; from:string; to:string; label:string; style:'solid'|'dashed'|'alignment'; handoff:boolean; recovery:boolean; tone:string; }
export interface FlowDiagramModel { version:string; id:string; title:string; kind:string; direction:string; lanes:Array<{id:string;label:string;type:string;order:number}>; nodes:FlowNodeModel[]; edges:FlowEdgeModel[]; }
export interface FlowDocumentModel { version:string; source:string; generatedAt:string; diagrams:FlowDiagramModel[]; wireframeMapping?:unknown; }
export interface BaseProps { children?: ReactNode; style?: CSSProperties; }
export function FlowCanvas(props: BaseProps & { theme?: 'light'|'dark'; density?: Density; locale?: Locale; direction?: 'horizontal'|'vertical'; showGrid?: boolean; title?: ReactNode; subtitle?: ReactNode; variant?: 'formal'|'legacy' }): JSX.Element;
export function FlowSectionHeader(props: BaseProps & { label?: ReactNode }): JSX.Element;
export function AutoFlowDiagram(props:{diagram:FlowDiagramModel;maxNodesPerPage?:number;showLegend?:boolean}):JSX.Element;
export function FlowGroup(props: BaseProps & { title?: ReactNode; subtitle?: ReactNode; tone?: Tone; direction?: 'horizontal'|'vertical' }): JSX.Element;
export function Swimlane(props: BaseProps & { label: ReactNode; description?: ReactNode; tone?: 'user'|'system'|'evidence'|'error'; index?: ReactNode; variant?: 'formal'|'legacy'; minHeight?: number|string }): JSX.Element;
export function PhaseHeader(props: { index?: ReactNode; label: ReactNode; sublabel?: ReactNode; active?: boolean }): JSX.Element;
export function StartEndNode(props: { label: ReactNode; type?: 'start'|'end'; sublabel?: ReactNode }): JSX.Element;
export function StepCard(props: { index?: ReactNode; title: ReactNode; subtitle?: ReactNode; steps?: ReactNode[]; tone?: Tone; status?: ReactNode; width?: number|string }): JSX.Element;
export function BranchConnector(props: { branches?: number; direction?: 'split'|'merge'; orientation?: 'horizontal'|'vertical'; length?: number; spread?: number; tone?: Tone; labels?: string[] }): JSX.Element;
export function FlowNode(props: { index?: ReactNode; label: ReactNode; sublabel?: ReactNode; tone?: Tone; variant?: 'card'|'solid'; active?: boolean; width?: number|string; wrap?: boolean; role?: 'user'|'system'; visualStyle?: 'formal'|'legacy' }): JSX.Element;
export function FlowConnector(props: { orientation?: 'horizontal'|'vertical'; tone?: Tone; dashed?: boolean; recovery?: boolean; label?: ReactNode; length?: number }): JSX.Element;
export function DecisionNode(props: { label: ReactNode; tone?: Tone; width?: number|string; shape?: 'diamond'|'pill' }): JSX.Element;
export function ChecklistGroup(props: { title?: ReactNode; items?: ReactNode[]; mode?: 'include'|'exclude' }): JSX.Element;
export function CodePanel(props: BaseProps & { title?: ReactNode; language?: string; code?: string; tone?: Tone }): JSX.Element;
export function CompareCard(props: { title: ReactNode; badgeLabel?: ReactNode; badgeTone?: Tone; items?: ReactNode[]; width?: number|string }): JSX.Element;
export function VSBadge(props: { label?: ReactNode }): JSX.Element;
export function SourceTag(props: { label: ReactNode; type?: 'official'|'reference' }): JSX.Element;
export function AnnotationTag(props: any): JSX.Element;
export function CalloutLeader(props: any): JSX.Element;
export function SpecCallout(props: any): JSX.Element;
export function BrowserFrame(props: BaseProps & { url?: string; width?: number|string; height?: number|string; title?: string }): JSX.Element;
export function SidePanel(props: BaseProps & { title?: ReactNode; position?: 'left'|'right'; width?: number|string; onClose?: ()=>void; dark?: boolean }): JSX.Element;
export function WireModal(props: BaseProps & { title: string; description?: ReactNode; primaryAction?: ReactNode; secondaryAction?: ReactNode; width?: number|string }): JSX.Element;
export function ChatPanel(props: BaseProps & { title?: ReactNode; contextLabel?: ReactNode; suggestions?: string[]; placeholder?: string; onSuggestion?: (value:string)=>void }): JSX.Element;
export function MessageBubble(props: BaseProps & { role?: 'user'|'assistant'; meta?: ReactNode }): JSX.Element;
export function SuggestionChip(props: BaseProps & { selected?: boolean; onClick?: ()=>void }): JSX.Element;
export interface WireRect { x: number; y: number; width: number; height: number; bleedX?: number; bleedY?: number }
export type AnnotationKind = 'interaction'|'content'|'note';
export function SelectionHighlight(props: BaseProps & { active?: boolean; rect?: WireRect }): JSX.Element;
export function FloatingTrigger(props: { anchor?: WireRect; expanded?: boolean; actions?: string[]; label?: string; actionWidth?: number }): JSX.Element;
export function AnnotationOverlay(props: BaseProps & { label?: ReactNode; x?: number|string; y?: number|string; tone?: AnnotationKind }): JSX.Element;
export function AnnotationCard(props: BaseProps & { kind?: AnnotationKind; label?: ReactNode; width?: number|string }): JSX.Element;
export function AnnotationRail(props: BaseProps & { width?: number|string }): JSX.Element;
export function WireStateBoard(props: BaseProps & { label?: string }): JSX.Element;
export function WireState(props: BaseProps & { label: ReactNode; outcome?: 'happy'|'fail'; sourceNodeId?: string; annotations?: ReactNode }): JSX.Element;
export function DeviceFrame(props: any): JSX.Element;
export function WireAvatar(props: any): JSX.Element;
export function WireBlock(props: any): JSX.Element;
export function WireButton(props: any): JSX.Element;
export function WireInput(props: any): JSX.Element;
export function WireNavBar(props: any): JSX.Element;
export function WireText(props: any): JSX.Element;
export function parseMermaidDiagram(source:string,metadata?:Record<string,unknown>):FlowDiagramModel;
export function parseUserFlowsMarkdown(markdown:string,sourceName?:string):FlowDocumentModel;
export function createWireframeMapping(document:FlowDocumentModel):unknown;
export function layoutDiagram(diagram:FlowDiagramModel,options?:Record<string,number>):FlowDiagramModel & {width:number;height:number};
export function partitionDiagram(diagram:FlowDiagramModel,maxNodes?:number):FlowDiagramModel[];
export function createWireframePlan(document:FlowDocumentModel):unknown;
export function auditWireframePlan(plan:unknown):{valid:boolean;findings:Array<{severity:string;message:string}>};
