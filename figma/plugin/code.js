figma.showUI(__html__, { width: 540, height: 590, themeColors: true });

const COLOR = {
  neutral: { bg:'#F5F5F5', border:'#F5F5F5', text:'#525252' }, primary: { bg:'#F0F8FB', border:'#1BA7F6', text:'#1BA7F6' },
  category: { bg:'#F5F5F5', border:'#F5F5F5', text:'#525252' }, success: { bg:'#F5F5F5', border:'#16A34A', text:'#525252' },
  danger: { bg:'#F5F5F5', border:'#DC2626', text:'#525252' }, warning: { bg:'#F5F5F5', border:'#F5F5F5', text:'#525252' },
};
const LANE = { user:'#F7F8FA', system:'#FFFFFF', evidence:'#FFFFFF', error:'#FFFFFF', main:'#FFFFFF' };
const hex = value => { const clean=value.replace('#',''); return {r:parseInt(clean.slice(0,2),16)/255,g:parseInt(clean.slice(2,4),16)/255,b:parseInt(clean.slice(4,6),16)/255}; };
const paint = value => [{type:'SOLID',color:hex(value)}];

async function textNode(value,size=13,weight='Regular',color='#18181B') {
  const font={family:'Inter',style:weight}; await figma.loadFontAsync(font);
  const text=figma.createText(); text.fontName=font; text.characters=String(value||''); text.fontSize=size; text.lineHeight={unit:'PERCENT',value:130}; text.fills=paint(color); return text;
}

function ranksFor(diagram) {
  const ranks=new Map(diagram.nodes.map(node=>[node.id,0])); const edges=diagram.edges.filter(edge=>!edge.recovery);
  for(let pass=0;pass<diagram.nodes.length;pass++){let changed=false;for(const edge of edges){const next=Math.min(diagram.nodes.length-1,(ranks.get(edge.from)||0)+(edge.handoff?0:1));if(next>(ranks.get(edge.to)||0)){ranks.set(edge.to,next);changed=true}}if(!changed)break} return ranks;
}
function layout(diagram){
  const nodeWidth=195,nodeHeight=66,rankGap=62,laneHeight=207,laneHeader=64,padding=28,titleHeight=78,titleGap=38;
  const ranks=ranksFor(diagram);const laneOrder=new Map(diagram.lanes.map((lane,index)=>[lane.id,index]));const occupancy=new Map();
  const nodes=diagram.nodes.map(node=>{const rank=ranks.get(node.id)||0;const lane=laneOrder.get(node.lane)||0;const key=`${lane}:${rank}`;const slot=occupancy.get(key)||0;occupancy.set(key,slot+1);const decision=node.kind==='decision';const width=decision?112:nodeWidth;const height=decision?112:nodeHeight;return{...node,rank,laneIndex:lane,x:padding+laneHeader+rank*(nodeWidth+rankGap)+(nodeWidth-width)/2,y:padding+titleHeight+titleGap+lane*laneHeight+74+slot*(nodeHeight+54),width,height}});
  const byId=new Map(nodes.map(node=>[node.id,node]));const use=new Map();const recoveryY=padding+titleHeight+titleGap+diagram.lanes.length*laneHeight-28;
  const edges=diagram.edges.filter(edge=>edge.style!=='alignment').map(edge=>{const from=byId.get(edge.from),to=byId.get(edge.to);if(!from||!to)return{...edge,points:[]};if(edge.recovery){const start={x:from.x+from.width/2,y:from.y+from.height};const end={x:to.x+to.width/2,y:to.y+to.height};return{...edge,points:[start,{x:start.x,y:recoveryY},{x:end.x,y:recoveryY},end]}}if(edge.handoff){const down=to.y>from.y;const start={x:from.x+from.width/2,y:down?from.y+from.height:from.y};const end={x:to.x+to.width/2,y:down?to.y:to.y+to.height};const midY=(start.y+end.y)/2;return{...edge,points:[start,{x:start.x,y:midY},{x:end.x,y:midY},end]}}const reverse=to.x<=from.x;const start={x:reverse?from.x:from.x+from.width,y:from.y+from.height/2};const end={x:reverse?to.x+to.width:to.x,y:to.y+to.height/2};const key=`${Math.min(from.rank,to.rank)}:${Math.max(from.rank,to.rank)}`;const index=use.get(key)||0;use.set(key,index+1);const mid=reverse?Math.min(start.x,end.x)-36-index*12:(start.x+end.x)/2+index*12;return{...edge,points:[start,{x:mid,y:start.y},{x:mid,y:end.y},end]}});
  const maxRank=Math.max(0,...nodes.map(node=>node.rank));return{...diagram,nodes,edges,width:Math.max(980,padding*2+laneHeader+(maxRank+1)*nodeWidth+maxRank*rankGap),height:padding*2+titleHeight+titleGap+Math.max(1,diagram.lanes.length)*laneHeight,laneHeight,laneHeader,padding,titleHeight,titleGap};
}

async function createNode(model) {
  const tone=COLOR[model.tone]||COLOR.neutral;const decision=model.kind==='decision';const size=decision?112:model.width;const frame=figma.createFrame();frame.name=`${model.kind}/${model.id}`;frame.resize(size,decision?112:model.height);frame.layoutMode='HORIZONTAL';frame.primaryAxisAlignItems='CENTER';frame.counterAxisAlignItems='CENTER';frame.paddingLeft=12;frame.paddingRight=12;frame.paddingTop=12;frame.paddingBottom=12;frame.cornerRadius=decision?10:12;frame.rotation=decision?45:0;frame.fills=paint(decision?'#F5F5F5':tone.bg);frame.strokes=paint(decision?'#F5F5F5':tone.border);frame.strokeWeight=1;frame.clipsContent=false;
  const label=await textNode(model.label,14,'Semi Bold',decision?'#525252':tone.text);label.textAlignHorizontal='CENTER';label.textAutoResize='HEIGHT';label.resize(size-24,label.height);label.rotation=decision?-45:0;frame.appendChild(label);return frame;
}
function addLine(parent,a,b,color,dashed,arrow){
  const line=figma.createLine();line.x=a.x;line.y=a.y;const dx=b.x-a.x,dy=b.y-a.y;const length=Math.sqrt(dx*dx+dy*dy);line.resize(length,0);line.rotation=Math.atan2(dy,dx)*180/Math.PI;line.strokes=paint(color);line.strokeWeight=1.5;if(dashed)line.dashPattern=[6,5];parent.appendChild(line);
  if(arrow){const tip=figma.createPolygon();tip.pointCount=3;tip.resize(9,8);tip.x=b.x-4.5;tip.y=b.y-4;tip.rotation=Math.atan2(dy,dx)*180/Math.PI+90;tip.fills=paint(color);parent.appendChild(tip)}
}
async function importDiagram(diagram,originY){
  const model=layout(diagram);const frame=figma.createFrame();frame.name=`Flowcraft/${diagram.title}`;frame.x=0;frame.y=originY;frame.resize(model.width,model.height);frame.fills=paint('#FFFFFF');frame.cornerRadius=20;frame.clipsContent=false;figma.currentPage.appendChild(frame);
  const titleFrame=figma.createFrame();titleFrame.name='Flow section title';titleFrame.x=model.padding;titleFrame.y=model.padding;titleFrame.resize(model.width-model.padding*2,model.titleHeight);titleFrame.cornerRadius=10;titleFrame.fills=paint('#FFFFFF');titleFrame.strokes=paint('#111111');titleFrame.layoutMode='HORIZONTAL';titleFrame.primaryAxisAlignItems='CENTER';titleFrame.counterAxisAlignItems='CENTER';frame.appendChild(titleFrame);const title=await textNode(diagram.title,20,'Semi Bold','#111111');title.textAlignHorizontal='CENTER';titleFrame.appendChild(title);
  for(let index=0;index<model.lanes.length;index++){const lane=model.lanes[index];const bg=figma.createFrame();bg.name=`Lane/${index+1}/${lane.type}`;bg.x=model.padding;bg.y=model.padding+model.titleHeight+model.titleGap+index*model.laneHeight;bg.resize(model.width-model.padding*2,model.laneHeight-16);bg.cornerRadius=20;bg.fills=paint(LANE[lane.type]||LANE.main);bg.strokes=paint('#CFCFCF');frame.appendChild(bg);const badge=figma.createEllipse();badge.resize(36,36);badge.x=14;badge.y=14;badge.fills=paint('#0EA5E9');bg.appendChild(badge);const number=await textNode(String(index+1),14,'Semi Bold','#FFFFFF');number.x=14+(36-number.width)/2;number.y=14+(36-number.height)/2;bg.appendChild(number);const label=await textNode(lane.label,16,'Semi Bold','#111111');label.x=66;label.y=14+(36-label.height)/2;bg.appendChild(label)}
  for(const edge of model.edges){for(let i=1;i<edge.points.length;i++){const color=edge.tone==='danger'?'#E23D3D':edge.tone==='success'?'#16A34A':edge.handoff?'#71717A':'#A1A1AA';addLine(frame,edge.points[i-1],edge.points[i],color,edge.style==='dashed'||edge.handoff,i===edge.points.length-1)}}
  for(const node of model.nodes){const layer=await createNode(node);layer.x=node.x;layer.y=node.y;frame.appendChild(layer)} return frame;
}
async function importDocument(document){await figma.currentPage.loadAsync();let y=0;const created=[];for(const diagram of document.diagrams||[]){const frame=await importDiagram(diagram,y);created.push(frame);y+=frame.height+120}figma.currentPage.selection=created;figma.viewport.scrollAndZoomIntoView(created);figma.ui.postMessage({type:'status',text:`Created ${created.length} editable flow frames.`});figma.notify(`Flowcraft: imported ${created.length} flows`)}

async function createComponentSet(name,kinds,y){
  const components=[];let x=0;
  for(const [toneName,tone] of Object.entries(COLOR)){
    const component=figma.createComponent();component.name=`Tone=${toneName}`;component.x=x;component.y=y;component.resize(name==='StartEndNode'?104:name==='DecisionNode'?112:195,name==='StartEndNode'?104:name==='DecisionNode'?112:66);component.layoutMode='HORIZONTAL';component.primaryAxisAlignItems='CENTER';component.counterAxisAlignItems='CENTER';component.cornerRadius=name==='DecisionNode'?10:name==='StartEndNode'?52:12;component.rotation=name==='DecisionNode'?45:0;component.fills=paint(tone.bg);component.strokes=paint(tone.border);component.strokeWeight=1;
    const label=await textNode(kinds,14,'Semi Bold',tone.text);label.textAlignHorizontal='CENTER';label.rotation=name==='DecisionNode'?-45:0;component.appendChild(label);components.push(component);x+=260;
  }
  const set=figma.combineAsVariants(components,figma.currentPage);set.name=name;return set;
}
async function createLibrary(){
  if(figma.editorType!=='figma')throw new Error('Component creation requires Figma Design.');await figma.currentPage.loadAsync();
  const sets=[await createComponentSet('FlowNode','Flow node',0),await createComponentSet('DecisionNode','Decision?',180),await createComponentSet('StartEndNode','Start / End',360)];
  figma.currentPage.selection=sets;figma.viewport.scrollAndZoomIntoView(sets);figma.ui.postMessage({type:'status',text:'Created FlowNode, DecisionNode, and StartEndNode component sets with semantic tone variants.'});figma.notify('Flowcraft component starter created');
}
figma.ui.onmessage=async message=>{try{if(message.type==='import-flow')await importDocument(message.document);if(message.type==='create-library')await createLibrary()}catch(error){const text=error instanceof Error?error.message:String(error);figma.ui.postMessage({type:'status',text:`Error: ${text}`});figma.notify(text,{error:true})}};
