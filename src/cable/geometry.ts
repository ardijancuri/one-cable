// A reel of strands shares one cylinder mesh. Each instance has its own path,
// insulation radius, lay angle and place in the sequence.
type V=[number,number,number]
type Curve=[V,V,V,V]
const tau=2*Math.PI
const plus=(p:V,q:V,t=1):V=>[p[0]+q[0]*t,p[1]+q[1]*t,p[2]+q[2]*t]
function unit(v:V):V {
  const d=Math.hypot(...v)
  return [v[0]/d,v[1]/d,v[2]/d]
}

// All three products use the same socket. The jacket stays registered when
// switching slides, even while the exposed conductors are changing.
export const socket:V=[412,337,-235]
export const tangent:V=[1,.716,-.788]
const up=unit([tangent[1],-1,0])
const front=unit([up[1]*tangent[2],-up[0]*tangent[2],up[0]*tangent[1]-up[1]])
const axis=unit(tangent)
const shell:Curve=[socket,plus(socket,tangent),socket,socket]
const black:V=[.068,.067,.070], blue:V=[.024,.327,.682], brown:V=[.385,.173,.082]
const greenYellow:V=[1,.77,.035], graphite:V=[.375,.358,.361], copper:V=[1,.45,.18]
const enum Surface {Copper,Plastic,Earth,Jacket,Filler}

// Coordinates run from the cut face (0) into the cable (1). The extra
// rings roll the normal across the tiny bevel at the freshly cut edge.
export function tube(steps:number,sides:number){
  const vertices:number[]=[],indices:number[]=[]
  function ring(t:number,bevel:number) {
    const base=vertices.length/4
    for(let i=0;i<=sides;i++) {
      const angle=tau*i/sides
      vertices.push(t,Math.cos(angle),Math.sin(angle),bevel)
      const a=base+i,b=a-sides-1
      if(base&&i)indices.push(b-1,a-1,a,b-1,a,b)
    }
  }
  // Extra rings form a shallow bore behind the outer jacket's lip.
  ring(0,-3)
  ring(0,-2)
  ring(0,-1)
  for(let i=0;i<=4;i++)ring(0,i/4)
  for(let i=1;i<=steps;i++)ring(i/steps,1)
  return {vertices:new Float32Array(vertices),indices:new Uint16Array(indices)}
}

export function cableParts(model:number){
  const groups={sleeves:[] as number[],wires:[] as number[]}
  function part(curve:Curve,kind:Surface,tint:V,radius:number,delay=0,
      length=0,offset=0,phase=0,spin=0,seed=0){
    const data=kind===Surface.Copper?groups.wires:groups.sleeves
    data.push(...tint,kind,radius,length,offset,phase,spin,delay,seed,0,...curve.flat())
  }
  function bundle(curve:Curve,radius:number,length:number,layers:number,delay:number) {
    const r=radius/(layers*2+1)
    for(let ring=0;ring<=layers;ring++) {
      const count=Math.max(1,ring*6)
      for(let i=0;i<count;i++){
        const id=ring*73+i*13+5
        const seed=Math.sin(id*31.79)
        const angle=tau*i/count+ring*.684
        const width=layers?r*(1.067+.009*seed):r
        const offset=ring*r*2*(1+.004*Math.sin(id))
        const spin=layers===0?0:layers===2?2.38:1.69
        part(curve,Surface.Copper,copper,width,delay,length,offset,angle,spin,seed)
      }
    }
  }
  part(shell,Surface.Jacket,black,142)
  if(model===0){
    bundle(shell,117.6,Math.hypot(...tangent)*302,5,0)
  }else{
    const flexible=model===1
    part(shell,Surface.Filler,[.735,.726,.702],119)
    // Each core exits the socket at a distinct depth and opens into a fan.
    // Mouth x/y, vertical slope, socket angle, insulation tint, and start time.
    const paths:[number,number,number,number,V,number][]=flexible?[
      [220,109,.53,-.51,blue,0],
      [154,202,.465,1.585,brown,.066],
      [172,319,.398,3.68,greenYellow,.13]
    ]:[
      [197,88,.36,-.595,black,.04],
      [151,174,.327,.662,graphite,.08],
      [134,251,.284,1.918,greenYellow,0],
      [150,343,.204,4.432,brown,.12],
      [207,416,.041,3.175,blue,.16]
    ]
    for(const [x,y,slope,angle,color,delay] of paths){
      const radial=plus(plus([0,0,0],up,Math.cos(angle)),front,Math.sin(angle))
      const end=plus(socket,radial,flexible?59:76)
      const mouth:V=[x,y,-58+Math.sin(angle)*85]
      const neck=plus(mouth,[1,slope,-.565],flexible?100:98)
      const root=plus(end,axis,-(flexible?92:76))
      if(color===brown&&!flexible)root[1]+=69
      if(color===blue&&!flexible)root[1]+=42
      if(color===greenYellow)root[1]+=flexible?45:-23
      if(color===graphite)root[1]+=11
      const curve:Curve=[mouth,neck,root,end]
      part(curve,color===greenYellow?Surface.Earth:Surface.Plastic,color,flexible?46:39.2,delay)
      bundle(curve,flexible?30:26.5,flexible?130:110,flexible?2:0,delay)
    }
  }
  return {sleeves:new Float32Array(groups.sleeves),wires:new Float32Array(groups.wires)}
}
