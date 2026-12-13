// The real-time geometry is swept along the spline as it unspools. The radius
// stays constant and each newly exposed length follows the same helical path.
export const vertex=`#version 300 es
layout(location=0) in vec4 section;
layout(location=1) in vec4 surface;
layout(location=2) in vec4 dimensions;
layout(location=3) in vec4 winding;
layout(location=4) in vec3 p0;
layout(location=5) in vec3 p1;
layout(location=6) in vec3 p2;
layout(location=7) in vec3 p3;

uniform highp int model;
uniform float travel;
uniform float opening;
out vec3 n;
out vec3 local;
out vec3 shape;
out vec3 baseColor;
out vec4 finish;
out vec4 detail;
out vec3 fiber;

mat2 turn(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
vec3 rotateObject(vec3 v) {
  v.zy=turn(-.16*travel)*v.zy;
  v.zx=turn(.52*travel)*v.zx;
  v.xy=turn(.145*travel)*v.xy;
  return v;
}

void main(){
  float kind=surface.w;
  bool wire=kind<.5;
  bool filler=kind>3.5;
  bool sleeve=kind>2.5;
  float t=section.x;
  float r=dimensions.x;
  float phase=winding.y;
  float seed=winding.z;
  float extend=smoothstep(phase,.72+phase,opening);
  float slide=0.;
  vec3 center,T;
  if(sleeve){
    float x=t*(filler?22.:1200.);
    float bend=243.*(1.-exp(-x/243.));
    vec3 dir=p1-p0;
    center=p0+vec3(x,dir.y*bend-.00015*x*x,dir.z*bend);
    T=normalize(vec3(1.,dir.y*exp(-x/243.)-.0003*x,dir.z*exp(-x/243.)));
    if(filler)center-=T*.55;
    else r-=11.*smoothstep(0.,455.,x);
    slide=x;
  }else if(model==0){
    center=p0;
    T=normalize(p1-p0);
  }else{
    float u=1.-extend*(wire?1.:1.-t);
    vec3 a=mix(p0,p1,u),b=mix(p1,p2,u),c=mix(p2,p3,u);
    vec3 first=mix(a,b,u),last=mix(b,c,u);
    center=mix(first,last,u);
    T=normalize(last-first);
    slide=(1.-u)*348.;
  }
  vec3 U=normalize(vec3(T.y,-T.x,0.));
  vec3 F=cross(U,T);
  vec3 radial=U*section.y+F*section.z;
  vec3 wall=radial;
  float side=section.y;
  float distanceToSkin=0.;
  float cut=0.;
  float depth=0.;
  if(wire) {
    float lengthExposed=dimensions.y;
    float speed=winding.x;
    float arm=dimensions.z;
    float start=model==0?.011+.007*seed+.031*arm/116.:phase+.385+.014*seed;
    float stop=model==0?.976+.013*seed:.84+phase;
    float unwrap=smoothstep(start,stop,opening);
    float s=unwrap*(1.-t);
    slide=lengthExposed*s;
    // The strand pitch relaxes slightly near the stripped end.
    float pitch=model==0?.151:0.;
    float angle=dimensions.w+speed*s+pitch*sin(3.141593*s);
    float twist=speed+3.141593*pitch*cos(3.141593*s);
    vec3 spoke=cos(angle)*U+sin(angle)*F;
    vec3 tangent=-sin(angle)*U+cos(angle)*F;
    float radius=arm*(1.+.005*sin(angle*3.+seed));
    center+=radius*spoke-T*(slide+unwrap*seed*r*.082+.29);
    // Tangent of the helix, with the cap still cut square to the whole bundle.
    wall=normalize(radial+T*(dot(radial,tangent)*twist*radius/lengthExposed));
    side=dot(radial,spoke);
    distanceToSkin=arm/r;
    cut=dot(spoke,U)*arm;
    depth=dot(spoke,F)*arm;
    if(model!=0)center-=T*.6;
  }
  bool centre=section.w<0.;
  float angle=max(0.,section.w)*1.57079633;
  float lip=r*(wire?(model==2?.057:.086):.031);
  float width=centre?0.:r-lip*(1.-sin(angle));
  if(kind>2.5&&!filler&&centre){
    if(section.w> -2.5)width=r*.846;
    if(section.w< -1.5)center+=T*38.;
  }
  if(!sleeve||filler){
    // Withdraw below the lip before changing the bundle inside the jacket.
    float recessed=1.-smoothstep(0.,.155,opening);
    center+=normalize(vec3(1.,.716,-.788))*(37.*recessed);
    if(!filler)center+=T*pow(t,6.)*4.;
  }
  vec3 point=center+radial*width+T*(lip*(1.-cos(angle)));
  local=normalize(wall*sin(angle)-T*cos(angle));
  vec3 pivot=vec3(412.,337.,-235.);
  vec3 pos=rotateObject(point-pivot);
  pos.xy*=1.-travel*.12;
  pos+=pivot+vec3(850.,30.,0.)*travel;
  gl_Position=vec4(pos.x/450.-1.,1.-pos.y/300.,-pos.z/2400.,1.);
  n=rotateObject(local);
  fiber=rotateObject(T);
  shape=point;
  baseColor=surface.rgb;
  finish=vec4(kind,1.-max(0.,section.w),seed,slide);
  detail=wire?vec4(side,distanceToSkin,cut,depth):vec4(section.yz*width/r,0.,0.);
}`

export const fragment=`#version 300 es
precision highp float;
in vec3 n;
in vec3 local;
in vec3 shape;
in vec3 baseColor;
in vec4 finish;
in vec4 detail;
in vec3 fiber;
uniform highp int model;
uniform float opening;
uniform float ivory;
uniform sampler2D ink;
out vec4 pixel;

float sq(float a){return a*a;}
float lobe(float a,float spread){return exp(-sq(a/spread));}
float noise(vec3 p){
  p=fract(p*.1031);
  p+=dot(p,p.yzx+33.33);
  return fract((p.x+p.y)*p.z)-.5;
}

vec3 conductor(vec3 N,float side,float grit){
  float seed=finish.z;
  float s=finish.w;
  float h=detail.z;
  float edge=finish.y;
  bool solid=model==2;
  float etched=noise(floor(vec3(side*154.,s*.061,seed*115.)));
  float scratch=grit*.068+etched*.06;
  // The lights are reflected along each strand. The wider reflections depend
  // on the angle of the whole bundle, while a smaller one follows the bevel.
  float v=side+.065*seed+.041*sin(s*.031+seed*2.)+.024*etched;
  v+=.095*sin(.013*s+.044*h+.32*seed);
  float key=lobe(v-.32,.29);
  float strip=lobe(v-.36,.128);
  float bounce=lobe(v+.48,.18);
  float thin=lobe(v+.56,.047);
  float grazing=lobe(v-.83,.103)+.42*lobe(v+.88,.09);
  vec3 warm=vec3(.98,.439,.188);
  vec3 spec=vec3(1.,.88,.67);
  vec3 metal=vec3(.245,.059,.028)+warm*(.75*key+.42*bounce+.66*grazing);
  metal+=spec*(.89*strip+.58*thin+.25*grazing);
  metal=mix(metal,metal*vec3(.69,.52,.37),lobe(v+.095,.115));
  if(!solid){
    // Occlusion at the valley between adjacent round wires.
    float cavity=smoothstep(.075,.75,detail.x);
    float skin=smoothstep(model==0?7.5:2.2,model==0?9.25:3.65,detail.y);
    float top=clamp(.5+.5*h/(model==0?110.:23.),0.,1.);
    float broad= model==0 ?
       .375+.19*top+.98*lobe(h-.097*s-21.,37.)+.80*lobe(h+76.-.057*s,24.) : 1.16;
    vec3 other=vec3(.44,.082,.018)*(.20+grazing*.42+.7*thin+.41*key);
    metal=mix(other,metal,cavity*skin);
    metal*=broad*(.97+seed*.14);
    metal+=spec*lobe(v-.27,.062)*cavity*skin*.36;
    metal+=vec3(.33,.093,.015)*lobe(v+.24,.13)*cavity;
    metal*=.70+.39*lobe(.014*s+seed*.93-3.23,2.32);
    metal+=spec*.26*lobe(v-.54,.043)*skin*cavity;
    metal+=vec3(.66,.32,.12)*grazing*lobe(h+.074*s+60.,28.);
    metal+=scratch*(.42+key);
  }else{
    metal+=spec*.38*strip+warm*.35*(thin+bounce)+scratch*.39;
    metal*=vec3(1.,.92,.82)+vec3(.05,.1,.13)*key;
    metal+=vec3(.64,.165,.039)*lobe(v+.35,.066);
  }
  metal*=.55+.45*smoothstep(0.,solid?12.:27.,s);
  // A separate finish across the sheared ends catches a broad, broken highlight.
  float brush=sin(dot(shape,vec3(1.3,2.13,.84))+seed*12.);
  float q=.495+.173*seed+.33*grit+.082*brush;
  if(model==0)q+=.00395*detail.w-.00185*detail.z+.065;
  vec3 cut=mix(vec3(.63,.211,.079),vec3(1.05,.612,.346),smoothstep(-.18,.56,q));
  cut+=vec3(.095,.255,.382)*smoothstep(.43,1.01,q);
  if(solid)cut=vec3(.992,.574,.302)+.047*grit+.048*sin(dot(shape.xy,vec2(.027,.047)));
  cut+=.094*grit+.035*brush;
  vec3 rim=vec3(1.26,.845,.53)*(.7+.4*N.z);
  metal=mix(metal,rim,lobe(edge-.55,.195));
  return mix(metal,cut,smoothstep(.63,.95,edge));
}

vec3 insulation(vec3 N,float side,float grit) {
  bool jacket=finish.x>2.5;
  float mouth=length(detail.xy);
  float face=smoothstep(.42,.98,finish.y);
  float x=finish.w;
  vec3 pigment=baseColor;
  float white=0.;
  // A new jacket finish runs from the right along the same sheath.
  if(jacket) {
    white=smoothstep(.0,.38,1.41*ivory-1.+min(x/650.,.92)+side*.023);
    pigment=mix(pigment,vec3(.924,.905,.867),white);
  }else if(finish.x>1.5){
    float stripe=cos(atan(detail.x,detail.y)*2.-.0017*x+.46);
    pigment=mix(vec3(.008,.466,.22),pigment,smoothstep(.60,.66,stripe));
  }
  float rough=grit*(jacket?.046:.061);
  float bright=side+rough-.50;
  float diffuse=.45+.34*smoothstep(-.56,.55,side)+.23*N.z;
  float spec=.17*lobe(bright,.248)+.122*lobe(bright,.091);
  float bounce=.085*lobe(side+.89,.13);
  float rim=.09*lobe(side-.965,.075)+.046*lobe(side+.95,.052);
  if(jacket) {
    spec*=.67+.135*sin(.018*x)+.05*white;
    diffuse=mix(diffuse,.705+.136*(.5+side)+.046*N.z,white);
    bounce*=.52;
  }
  vec3 rgb=pigment*diffuse+vec3(.96,.98,1.)*(spec+rim+bounce);
  rgb+=(.047+spec*.43+rim*.28)*grit;
  if(!jacket){
    float shade=.54+.46*smoothstep(0.,108.,x);
    if(baseColor.b>.51&&model==2)shade*=1.-.32*smoothstep(.1,.85,side);
    if(finish.x>1.5&&model==1)shade*=1.-.35*smoothstep(.3,.83,side);
    rgb*=shade;
  }
  vec3 end=pigment*1.17+vec3(.063)+.091*grit;
  if(finish.x>3.5) {
    // Flecked bedding just inside the outer insulation.
    float count=model==1?3.:5.;
    float radius=model==1?.496:.639;
    float halfArc=3.141593/count;
    float angle=atan(detail.y,detail.x)+(model==1?.51:.595);
    float diff=mod(angle+halfArc,2.*halfArc)-halfArc;
    float gap=sqrt(max(0.,sq(mouth)+sq(radius)-2.*mouth*radius*cos(diff)));
    float contact=smoothstep(.335,.58,gap);
    float lip=1.-smoothstep(.79,1.,mouth);
    rgb=baseColor*(.94+grit*.38)*(.53+.47*contact)*(.72+.28*lip);
    rgb*=.04+.96*smoothstep(0.,.22,opening);
    return rgb;
  }
  if(jacket) {
    end*=.061+.939*smoothstep(.843,.859,mouth);
    end+=vec3(.057,.016,.005)*lobe(mouth-.865,.03)*(1.-white);
    vec2 uv=vec2((shape.x-551.)/235.,.5+(-detail.x+.075)*5.8);
    rgb+=vec3(1.,.96,.92)*texture(ink,uv).a*mix(.25,-.27,white)*(.90+.24*grit);
  }else {
    end*=.19+.81*smoothstep(.59,.80,mouth);
    end+=vec3(.125,.051,.014)*lobe(mouth-.76,.065);
  }
  rgb+=lobe(finish.y-.32,.18)*(.075+.11*side);
  return mix(rgb,end,face);
}

void main(){
  vec3 N=normalize(n);
  float side=dot(N,normalize(vec3(fiber.y,-fiber.x,0.)));
  float grit=noise(floor(shape*1.66));
  vec3 rgb=finish.x<.5?conductor(N,side,grit):insulation(N,side,grit);
  if(finish.x<2.5)rgb*=.07+.93*smoothstep(.0,.15,opening);
  pixel=vec4(clamp(rgb,0.,1.),1.);
}`
