figma.showUI(__html__, { width: 540, height: 590, themeColors: true });

const COLOR = {
  neutral: { bg:'#FFFFFF', border:'#D4D4D8', text:'#18181B' }, primary: { bg:'#EAF1FE', border:'#3A6FF0', text:'#1D3F9E' },
  category: { bg:'#F1EDFE', border:'#7C5CFC', text:'#4D2FC9' }, success: { bg:'#EAF7EE', border:'#16A34A', text:'#0D6B32' },
  danger: { bg:'#FCEAEA', border:'#E23D3D', text:'#A12424' }, warning: { bg:'#FFF4D6', border:'#D97706', text:'#7C3A03' },
};
const LANE = { user:'#F5F9FF', system:'#FAF8FF', evidence:'#F0FDF4', error:'#FFF1F2', main:'#FAFAFA' };
const hex = value => { const clean=value.replace('#',''); return {r:parseInt(clean.slice(0,2),16)/255,g:parseInt(clean.slice(2,4),16)/255,b:parseInt(clean.slice(4,6),16)/255}; };
const paint = value => [{type:'SOLID',color:hex(value)}];

async function textNode(value,size=13,weight='Regular',color='#18181B') {
  const font={family:'Inter',style:weight}; await figma.loadFontAsync(font);
  const text=figma.createText(); text.fontName=font; text.characters=String(value||''); text.fontSize=size; text.lineHeight={unit:'PERCENT',value:130}; text.fills=paint(color); return text;
}

function ranksFor(diagram) {
  const ranks=new Map(diagram.nodes.map(node=>[node.id,0])); const edges=diagram.edges.filter(edge=>!edge.recovery&&edge.style!=='alignment');
  for(let pass=0;pass<diagram.nodes.length;pass++){let changed=false;for(const edge of edges){const next=Math.min(diagram.nodes.length-1,(ranks.get(edge.from)||0)+1);if(next>(ranks.get(edge.to)||0)){ranks.set(edge.to,next);changed=true}}if(!changed)break} return ranks;
}
function layout(diagram){
  const nodeWidth=224,nodeHeight=76,rankGap=112,laneHeight=156,laneHeader=156,padding=32;const ranks=ranksFor(diagram);const laneOrder=new Map(diagram.lanes.map((lane,index)=>[lane.id,index]));const occupancy=new Map();
  const nodes=diagram.nodes.map(node=>{const rank=ranks.get(node.id)||0;const lane=laneOrder.get(node.lane)||0;const key=`${lane}:${rank}`;const slot=occupancy.get(key)||0;occupancy.set(key,slot+1);return{...node,rank,x:padding+laneHeader+rank*(nodeWidth+rankGap),y:padding+lane*laneHeight+slot*(nodeHeight+18),width:nodeWidth,height:nodeHeight}});
  const byId=new Map(nodes.map(node=>[node.id,node]));const use=new Map();const edges=diagram.edges.filter(edge=>edge.style!=='alignment').map(edge=>{const from=byId.get(edge.from),to=byId.get(edge.to);if(!from||!to)return{...edge,points:[]};const reverse=to.x<=from.x;const start={x:reverse?from.x:from.x+from.width,y:from.y+from.height/2};const end={x:reverse?to.x+to.width:to.x,y:to.y+to.height/2};const key=`${Math.min(from.rank,to.rank)}:${Math.max(from.rank,to.rank)}`;const index=use.get(key)||0;use.set(key,index+1);const mid=reverse?Math.min(start.x,end.x)-36-index*12:(start.x+end.x)/2+index*12;return{...edge,points:[start,{x:mid,y:start.y},{x:mid,y:end.y},end]}});
  const maxRank=Math.max(0,...nodes.map(node=>node.rank));return{...diagram,nodes,edges,width:padding*2+laneHeader+(maxRank+1)*nodeWidth+maxRank*rankGap,height:padding*2+Math.max(1,diagram.lanes.length)*laneHeight,laneHeight,laneHeader,padding};
}

async function createNode(model) {
  const tone=COLOR[model.tone]||COLOR.neutral;const frame=figma.createFrame();frame.name=`${model.kind}/${model.id}`;frame.resize(model.width,model.height);frame.layoutMode='HORIZONTAL';frame.primaryAxisAlignItems='CENTER';frame.counterAxisAlignItems='CENTER';frame.paddingLeft=16;frame.paddingRight=16;frame.paddingTop=12;frame.paddingBottom=12;frame.cornerRadius=model.kind==='decision'?38:12;frame.fills=paint(tone.bg);frame.strokes=paint(tone.border);frame.strokeWeight=1.5;frame.clipsContent=false;
  const label=await textNode(model.label,13,'Semi Bold',tone.text);label.textAlignHorizontal='CENTER';label.textAutoResize='HEIGHT';label.resize(model.width-32,label.height);frame.appendChild(label);return frame;
}
function addLine(parent,a,b,color,dashed,arrow){
  const line=figma.createLine();line.x=a.x;line.y=a.y;const dx=b.x-a.x,dy=b.y-a.y;const length=Math.sqrt(dx*dx+dy*dy);line.resize(length,0);line.rotation=Math.atan2(dy,dx)*180/Math.PI;line.strokes=paint(color);line.strokeWeight=1.5;if(dashed)line.dashPattern=[6,5];parent.appendChild(line);
  if(arrow){const tip=figma.createPolygon();tip.pointCount=3;tip.resize(9,8);tip.x=b.x-4.5;tip.y=b.y-4;tip.rotation=Math.atan2(dy,dx)*180/Math.PI+90;tip.fills=paint(color);parent.appendChild(tip)}
}
async function importDiagram(diagram,originY){
  const model=layout(diagram);const frame=figma.createFrame();frame.name=`Flowcraft/${diagram.title}`;frame.x=0;frame.y=originY;frame.resize(model.width,model.height);frame.fills=paint('#FFFFFF');frame.cornerRadius=20;frame.clipsContent=false;figma.currentPage.appendChild(frame);
  for(let index=0;index<model.lanes.length;index++){const lane=model.lanes[index];const bg=figma.createFrame();bg.name=`Lane/${lane.type}`;bg.x=0;bg.y=model.padding+index*model.laneHeight;bg.resize(model.width,model.laneHeight-8);bg.fills=paint(LANE[lane.type]||LANE.main);bg.strokes=paint('#E4E4E7');frame.appendChild(bg);const label=await textNode(lane.label,12,'Semi Bold','#52525B');label.x=18;label.y=(bg.height-label.height)/2;bg.appendChild(label)}
  for(const edge of model.edges){for(let i=1;i<edge.points.length;i++){const color=edge.tone==='danger'?'#E23D3D':edge.tone==='success'?'#16A34A':edge.handoff?'#71717A':'#A1A1AA';addLine(frame,edge.points[i-1],edge.points[i],color,edge.style==='dashed'||edge.handoff,i===edge.points.length-1)}}
  for(const node of model.nodes){const layer=await createNode(node);layer.x=node.x;layer.y=node.y;frame.appendChild(layer)} return frame;
}
async function importDocument(document){await figma.currentPage.loadAsync();let y=0;const created=[];for(const diagram of document.diagrams||[]){const frame=await importDiagram(diagram,y);created.push(frame);y+=frame.height+120}figma.currentPage.selection=created;figma.viewport.scrollAndZoomIntoView(created);figma.ui.postMessage({type:'status',text:`Created ${created.length} editable flow frames.`});figma.notify(`Flowcraft: imported ${created.length} flows`)}

async function createComponentSet(name,kinds,y){
  const components=[];let x=0;
  for(const [toneName,tone] of Object.entries(COLOR)){
    const component=figma.createComponent();component.name=`Tone=${toneName}`;component.x=x;component.y=y;component.resize(name==='StartEndNode'?104:224,name==='StartEndNode'?104:76);component.layoutMode='HORIZONTAL';component.primaryAxisAlignItems='CENTER';component.counterAxisAlignItems='CENTER';component.cornerRadius=name==='DecisionNode'?38:name==='StartEndNode'?52:12;component.fills=paint(tone.bg);component.strokes=paint(tone.border);component.strokeWeight=1.5;
    const label=await textNode(kinds,13,'Semi Bold',tone.text);label.textAlignHorizontal='CENTER';component.appendChild(label);components.push(component);x+=260;
  }
  const set=figma.combineAsVariants(components,figma.currentPage);set.name=name;return set;
}
async function createLibrary(){
  if(figma.editorType!=='figma')throw new Error('Component creation requires Figma Design.');await figma.currentPage.loadAsync();
  const sets=[await createComponentSet('FlowNode','Flow node',0),await createComponentSet('DecisionNode','Decision?',180),await createComponentSet('StartEndNode','Start / End',360)];
  figma.currentPage.selection=sets;figma.viewport.scrollAndZoomIntoView(sets);figma.ui.postMessage({type:'status',text:'Created FlowNode, DecisionNode, and StartEndNode component sets with semantic tone variants.'});figma.notify('Flowcraft component starter created');
}
figma.ui.onmessage=async message=>{try{if(message.type==='import-flow')await importDocument(message.document);if(message.type==='create-library')await createLibrary()}catch(error){const text=error instanceof Error?error.message:String(error);figma.ui.postMessage({type:'status',text:`Error: ${text}`});figma.notify(text,{error:true})}};
