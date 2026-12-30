// Six original equations; no image, texture, or reference-picture sampling.
// Palette from public/zelscan-lab/malachite.svg: #031e1c #02453d #08755d
// #19af87 #48d2a2 #91ffda. Always fades to true black.
const VS=`#version 300 es
precision highp float;
out vec2 uv;
void main(){vec2 p=vec2(float((gl_VertexID<<1)&2),float(gl_VertexID&2));uv=p;gl_Position=vec4(p*2.-1.,0.,1.);}`;
const FS=`#version 300 es
precision highp float;
in vec2 uv;
out vec4 outColor;
uniform vec2 resolution;
uniform float elapsed;
uniform int variant;
uniform int starPalette;
float sat(float x){return clamp(x,0.,1.);}
float g(float x,float w){return exp(-pow(x/w,2.));}
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
vec3 palette(float v){
 v=sat(v);vec3 c=mix(vec3(0),vec3(3,30,28)/255.,smoothstep(0.,.22,v));
 c=mix(c,vec3(2,69,61)/255.,smoothstep(.17,.42,v));
 c=mix(c,vec3(8,117,93)/255.,smoothstep(.35,.60,v));
 c=mix(c,vec3(25,175,135)/255.,smoothstep(.54,.76,v));
 c=mix(c,vec3(72,210,162)/255.,smoothstep(.72,.90,v));
 return mix(c,vec3(145,255,218)/255.,smoothstep(.88,1.,v));
}
// Refracted light behind a stationary set of cylindrical glass flutes.
// Four independent spectral palettes; the light source, crest, and dispersion
// oscillate on a closed 10-second cycle. No image or texture sampling.
vec3 glassField(vec2 p,int kind,float phase){
  // Keep physical flute widths stable on wide screens and avoid moire.
  float count=clamp(resolution.x/8.7,100.,195.);
  float cell=floor(p.x*count);
  float f=fract(p.x*count);
  float lens=sin((f-.5)*3.14159265);
  float cyl=cos((f-.5)*3.14159265);
  float irregular=noise(vec2(cell*.087,9.));
  float shift=.0045*lens+.0017*(irregular-.5);
  float x=p.x+shift;
  float center=.5+.028*sin(phase)+.011*sin(phase*2.+.9);
  float dx=x-center;
  float breath=.94+.11*sin(phase+.3);
  float verticalRefraction=.012*lens+.011*(irregular-.5)+.008*sin(phase+cell*.075);
  float y=max(0.,p.y+verticalRefraction);
  float width=kind==7?.104:kind==8?.145:kind==9?.078:.060;
  float height=kind==7?.62:kind==8?.53:kind==9?.73:.58;
  float shoulders=kind==8?1.28:kind==10?.40:1.;
  float tall=.115+height*g(dx,width)*breath+shoulders*(.13*g(dx+.14,.055)+.10*g(dx-.155,.065));
  float plume=exp(-pow(y/max(.07,tall),1.82))*g(dx,kind==8?.34:kind==10?.21:.27);
  float shoulder=(.65+.11*sin(phase+.5))*exp(-pow(y/(.12+.10*g(dx,.28)),1.55));
  float edge=exp(-y*19.);
  float v=sat(.76*plume+.44*shoulder+.23*edge);
  vec3 deep,mid,bright,pale,hot;
  // All stops sampled from the Zelscan malachite artwork: 
  // #031e1c #02453d #08755d #19af87 #48d2a2 #91ffda #caffed.
  if(kind==7){
    deep=vec3(3,30,28)/255.;mid=vec3(8,117,93)/255.;bright=vec3(25,175,135)/255.;
    pale=vec3(202,255,237)/255.;hot=vec3(145,255,218)/255.;
  }else if(kind==8){
    deep=vec3(3,30,28)/255.;mid=vec3(2,69,61)/255.;bright=vec3(72,210,162)/255.;
    pale=vec3(145,255,218)/255.;hot=vec3(25,175,135)/255.;
  }else if(kind==9){
    deep=vec3(8,56,52)/255.;mid=vec3(8,117,93)/255.;bright=vec3(25,175,135)/255.;
    pale=vec3(202,255,237)/255.;hot=vec3(72,210,162)/255.;
  }else{
    deep=vec3(3,30,28)/255.;mid=vec3(2,69,61)/255.;bright=vec3(8,117,93)/255.;
    pale=vec3(145,255,218)/255.;hot=vec3(202,255,237)/255.;
  }
  vec3 c=mix(vec3(0),deep,smoothstep(0.,.25,v));
  c=mix(c,mid,smoothstep(.20,.54,v));
  c=mix(c,bright,smoothstep(.48,.77,v));
  c=mix(c,pale,smoothstep(.75,1.,v));
  // The warm core rises into a broad, soft arch with two smaller shoulders.
  float crestHeight=kind==7?.143:kind==8?.111:kind==9?.180:.132;
  float crest=.018+crestHeight*exp(-abs(dx)/(width*.78))*breath+shoulders*(.019*g(dx-.14,.039)+.016*g(dx+.14,.044));
  float core=(1.-smoothstep(crest-.018,crest+.038,y))*g(dx,width*1.63);
  float halo=g(y-crest,.028)*g(dx,.20);
  c=mix(c,hot,sat(core*.91));
  c=mix(c,pale,sat(.61*halo*(1.-core*.70)));
  c+=pale*edge*.075;
  // Bright thin edge from the cylindrical lenses, not animated stripes.
  float spec=.11*g(f-.27,.099)+.04*g(f-.72,.04);
  float refract=.86+.12*cyl+spec;
  c*=refract;
  c+=pale*(spec*.13)*smoothstep(.16,.85,v);
  return clamp(c,0.,1.);
}
// Alternative choreographies for the original Peak; identical design language,
// no texture lookups, four smooth cyclic variations of its light envelope.
vec3 peakMotion(vec2 p,int kind,float time){
  float x=p.x,y=p.y;
  float phase=time*6.2831853/10.;
  float center=.5,breathe=.5+.5*sin(phase);
  float width=.041+.145*exp(-y*5.2);
  float height=2.15,rimStrength=.30;
  float strength=.81,pulse=0.,twin=0.;
  if(kind==11){
    // Breathe: widening the base and extending the central shaft.
    width=.033+(.105+.082*breathe)*exp(-y*(4.3-1.0*breathe));
    height=mix(3.05,1.56,breathe);strength=mix(.61,.86,breathe);
    rimStrength=.24+.09*breathe;
  }else if(kind==12){
    // Drift: the lighting travels behind a stationary bank of vertical filaments.
    center=.5+.155*sin(phase);
    width=.038+(.13+.025*cos(phase*2.))*exp(-y*5.1);
    height=2.12+.26*sin(phase*2.+.5);
  }else if(kind==13){
    // Two restrained waves of light travelling downward, without flashing.
    float q=fract(time/7.);
    float q2=fract(q+.51);
    pulse=.49*g(y-(q*.73-.035),.092)*pow(sin(q*3.14159265),2.)
         +.26*g(y-(q2*.73-.035),.11)*pow(sin(q2*3.14159265),2.);
    height=2.48;
  }else{
    // Twin peaks breathe apart and meet again at the centre of the field.
    float sep=.038+.165*(.5+.5*cos(phase));
    float dx1=x-(.5-sep),dx2=x-(.5+sep);
    float w=.034+.083*exp(-y*4.4);
    float a=.72*g(dx1,w)*exp(-y*2.05),b=.72*g(dx2,w)*exp(-y*2.05);
    twin=max(a,b)+.42*min(a,b);
    twin+=.10*g(x-.5,.22)*exp(-y*4.7);
    strength=.12;rimStrength=.29;
  }
  float dx=x-center;
  float spear=g(dx,max(.027,width))*exp(-y*height);
  float veil=g(dx,.255)*exp(-y*4.8),rim=exp(-y*16.);
  // Match the broad, uneven curtain filaments of the original Peak,
  // not the much finer regular flutes of the separate Glass family.
  float filament=.5+.5*sin(x*210.+noise(vec2(x*90.,2.))*5.+phase*.55);
  float fine=pow(filament,3.5)*(.10+.09*g(dx,.15))*exp(-y*5.);
  float light=strength*spear+.18*veil+rimStrength*rim+fine+.16*g(dx,.065)*exp(-y*10.);
  light+=pulse*g(dx,.13+.07*y)+twin;
  return palette(sat(light));
}
// RSMine: light studies on a dark stage. Coordinates follow the visible hero,
// so the crests stay in the same part of the composition on a phone.
vec3 streamLight(vec2 p,int kind,float t){
  float x=p.x,y=p.y;
  vec3 violet=vec3(.47,.21,1.), lilac=vec3(.83,.69,1.), jade=vec3(.06,.92,.68);
  vec3 indigo=vec3(.14,.16,.76), blue=vec3(.22,.49,1.);
  float a=sin(.81*t),b=cos(.61*t);
  vec3 c=vec3(0.);
  if(kind==15){
    // Thin ellipse catching a moving key light, with a much softer outer falloff.
    float d=y-.11-.048*a+1.22*pow(abs(x-.52-.08*b),2.);
    float key=g(x-.62-.21*a,.24);
    c=violet*(.46+.18*key)*g(d,.24)+indigo*.55*g(d-.08,.35);
    c+=lilac*(.23+.55*key)*g(d,.036)+vec3(.64,.78,1.)*key*.68*g(d,.006);
    c*=.36+.64*smoothstep(-.08,.04,d);
    c+=jade*.29*g(x-.04,.28)*g(y,.32);
  }else if(kind==16){
    // Twin pools, lit from opposite edges.
    float l=length(vec2((x-.12-.09*a)*1.7,(y+.08-.12*b)*1.35));
    float r=length(vec2((x-.87+.07*b)*1.6,(y-.12+.13*a)*1.45));
    c=jade*g(l,.43)*.81+violet*g(r,.47)*1.06+blue*.33*g(x-.57,.32)*g(y,.36);
    c+=vec3(.57,.78,1.)*(g(l,.16)+g(r,.19))*.56;
  }else if(kind==17){
    // Overlapping folds with a soft illuminated return.
    for(int i=0;i<4;i++){
      float k=float(i);
      float d=y+.25-.225*k-.33*x+.17*sin(x*5.1+t*.42+k*.91)+.04*a;
      float edge=g(d,.12+.018*k)*(.34+.66*smoothstep(-.04,.016,d));
      c=c*(1.-.59*smoothstep(-.03,.045,d))+mix(lilac,indigo,k/3.)*(edge+.16*g(d,.022));
    }
    c*=g(x-.28-.16*b,.72)*exp(-1.6*y);
  }else if(kind==18){
    // Thin rose sunrise reflected in the top of a violet atmosphere.
    float d=y+.09-.08*sin(x*4.6+t*.72)-.07*g(x-.68-.12*a,.27);
    c=vec3(.85,.16,.43)*g(d,.19)+violet*.55*g(d-.14,.24);
    c+=vec3(1.,.63,.27)*g(d,.084)*(.49+.51*g(x-.59-.19*b,.26));
    c*=g(x-.58+.09*a,.58);
  }else if(kind==19){
    // A spectral fan through a narrow slit.
    float f=atan(y+.13,x-.43-.12*a);
    float r=length(vec2(x-.43-.12*a,y+.13));
    f+=.14*sin(5.*r-.7*t);
    c=violet*g(f-2.32,.34)+blue*g(f-1.65,.47)+jade*.87*g(f-.96,.27);
    c+=vec3(.63,.77,1.)*g(f-2.02,.094);
    c=(c+vec3(.42,.27,.59))*exp(-r*3.15)*1.58;
  }else if(kind==20){
    // Cool overlapping sheets of light with clean diagonal edges.
    for(int i=0;i<3;i++){
      float k=float(i);
      float d=x+.81*y-.23-.31*k-.093*sin(t*.56+k);
      float v=g(d,.19)*(.15+.85*smoothstep(-.012,.034,d));
      c+=mix(blue,vec3(.72,.92,1.),k*.49)*v;
    }
    c=(c+.17*indigo)*exp(-y*3.6);
  }else{
    // Smoky graphite and a low silver sheen.
    float d=y+.06+.15*cos(x*5.4+t*.45)+.045*sin(x*11.-t*.32);
    c=vec3(.47,.49,.56)*g(d,.17)+vec3(.22,.19,.34)*g(d+.08,.42);
    c*=.34+.66*g(x-.45+.27*b,.46);
  }
  return c;
}
// Crystalbox: moving softboxes behind diagonal satin grooves, in neutral light.
float frost(vec2 p, float time, bool dark) {
  float aspect = resolution.x / resolution.y;
  float phase = time * .523599;
  float axis = dot(vec2(p.x * aspect,p.y), vec2(.391,.921));
  // Five ridges travel past the viewer in each 12-second lighting cycle.
  float groove = 6.283185 * axis / clamp(.029 * aspect,.026,.059) - 5.*phase;
  float ripple = sin(groove-.314);
  float ridge = pow(.5+.5*cos(groove-1.95),4.);
  float drift = .115*sin(phase) + .034*sin(2.*phase+.4);
  float u = p.x - .37*p.y/max(.85,aspect) + .006*ripple;
  float left = u - .214 + .072*smoothstep(1.,1.85,aspect) - drift;
  float right = u - .914 + .105*sin(phase+.45);
  float key = .49*g(abs(left),.195) + .29*g(abs(left+.018),.089);
  float rim = .43*g(abs(right),.19) + .33*g(abs(right-.035),.094);
  float light = key + rim + .13 + .12*g(abs(u-.44),.35);
  // A narrow reflected strip travels between the two broader sources.
  float strip = u - .473 - .309*sin(phase-.87);
  float glint = g(abs(strip),.058) * (.68+.32*cos(phase*2.+.8));
  light += .235*glint;
  if (dark) {
    // Put the reflections in the negative space, with deep charcoal at the edges.
    float shade = .5 + .5*sin(phase+.4);
    light = .046 + .115*(key+rim) + .13*g(abs(strip),.185)
          + .46*glint + .24*g(abs(u-.82+.15*shade),.082);
  }
  float textureLight = (.076*ridge + .032*ripple - .017)*(.40+light);
  float falloff = 1.-smoothstep(.04,.74,p.y);
  // Soften the highlights crossing the header links and wordmark.
  float rail = min(.46, .5/aspect);
  float center = 1.-smoothstep(rail-.1,rail+.1,abs(p.x-.5));
  falloff *= 1. - (.13+.28*center) * (1.-smoothstep(.08,.28,p.y));
  return (.84*light + textureLight + .022*(hash(gl_FragCoord.xy)-.5))*falloff;
}
// Zvezda: a curved light trail and a second, much thinner reflected edge.
vec3 starTrail(vec2 p,float t){
  float a=sin(t*.77), b=cos(t*.53);
  float x=p.x, y=p.y;
  float curve=.035+.25*(x-.48)+.105*sin(4.6*x+.4*b)+.048*a;
  float d=y-curve;
  float key=g(x-.48-.21*a,.32);
  float edge=.305*g(d,.009)+.27*g(d,.086);
  float halo=.39*g(d,.27)*(.35+.65*smoothstep(-.08,.04,d));
  float reflection=.27*g(d+.045+.082*x,.013)*g(x-.5+.2*b,.27);
  return vec3((edge+halo)*(.28+.72*key)+reflection+.105*g(y,.26)*g(x-.70,.46));
}
// A fan of folded strips. Light drifts along the folds without rotating the page.
vec3 starPleats(vec2 p,float t){
  float x=p.x,y=p.y;
  float u=x-.64*y+.11*sin(x*4.2+.58*t)+.025*cos(y*6.+t);
  float v=.0;
  for(int i=0;i<7;i++){
    float k=float(i), d=u-.115*k+.087;
    float key=g(u-.34-.24*sin(t*.84),.33);
    float shade=.18+.80*smoothstep(-.002,.012,d);
    v+=g(d,.073)*shade*(.23+.77*key);
  }
  return vec3((v+.16)*exp(-y*2.85));
}
vec3 starTint(vec3 c,vec2 p,int tone){
  float l=max(c.r,max(c.g,c.b));
  // Compress the brighter source palettes before tinting to keep their gradients.
  if(variant>=15 && variant<=20) {
    l=.7*l+.3*dot(c,vec3(.30,.48,.22));
    if(l>.52) l=.52+.48*(1.-exp(-2.*(l-.52)));
  }
  // Coral and pale apricot, with the petrol blue of the questionnaire.
  vec3 deep=vec3(.21,.026,.036), mid=vec3(.88,.205,.126), hot=vec3(1.,.73,.48);
  if(tone==2){
    deep=vec3(.165,.031,.027);mid=vec3(.88,.37,.127);hot=vec3(1.,.86,.67);
  }else if(tone==3){
    deep=vec3(.012,.088,.116);mid=vec3(.025,.39,.46);hot=vec3(.58,.87,.88);
  }else if(tone==5){
    deep=vec3(.012,.054,.123);mid=vec3(.022,.48,.72);hot=vec3(.51,.94,1.);
  }else if(tone==4){
    float warm=smoothstep(.22,.82,p.x+.08*sin(elapsed*.36));
    deep=mix(vec3(.01,.10,.119),deep,warm);
    mid=mix(vec3(.025,.42,.49),mid,warm);
    hot=mix(vec3(.6,.91,.95),hot,warm);
  }
  vec3 color=mix(vec3(0),deep,smoothstep(0.,.28,l));
  color=mix(color,mid,smoothstep(.16,.78,l));
  float textBand=smoothstep(.0,.13,p.y)*(1.-smoothstep(.26,.46,p.y));
  float rail=1.-smoothstep(.25,.52,abs(p.x-.5));
  float falloff=1.-.32*textBand-.23*rail*(1.-smoothstep(.06,.18,p.y));
  return mix(color,hot,smoothstep(.69,1.,l))*falloff;
}
void main(){
 vec2 p=vec2(uv.x,1.-uv.y);
 float x=p.x,y=p.y,t=elapsed*.38,L=0.;
 vec3 c=vec3(0.);
 if(variant==1){
   // Optical fan: several soft, curved ray lobes converging at top right.
   vec2 o=vec2(1.028+.012*sin(t*.72),-.025+.012*cos(t*.8));
   vec2 d=vec2((o.x-x)*1.05,(y-o.y)*1.26);
   float r=length(d),a=atan(d.y,d.x);
   float f=a+.035*sin(r*6.4-t*.55)+.022*cos(r*10.+t*.3);
   float ray=g(f-.13,.085)*.35+g(f-.36,.105)*.44+g(f-.60,.108)*.44
            +g(f-.88,.11)*.38+g(f-1.16,.14)*.32;
   L=exp(-r*3.6)*.69+ray*exp(-r*1.55)*(.80+.20*sin(t*.7+r*3.));
   L+=g(r,.19)*.32; L*=1.-smoothstep(.34,1.,y)*.74;
   c=palette(L);
 }else if(variant==2){
   // Seafoam ceiling: broad bright horizontal upper band, soft undulation below.
   float depth=.37+.052*sin(x*5.2+t*.75)+.028*cos(x*11.-t*.43);
   float broad=exp(-pow(y/max(.13,depth),1.65));
   float topLine=exp(-y*13.5),side=.90+.10*cos((x-.51)*5.+t*.4);
   L=(.68*broad+.34*topLine)*side+.075*g(y-.18,.16)*g(x-.4-.10*sin(t*.4),.29);
   c=palette(L);
 }else if(variant==3){
   // Concentrated luminous horizon: narrow crest and a longer central plume.
   float crest=.145+.15*g(x-.49-.047*sin(t*.55),.18)+.022*sin(x*12.+t);
   float hot=1.-smoothstep(crest*.35,crest+.095,y);
   float cloud=exp(-pow(y/(crest+.16),2.0)),edge=exp(-y*18.);
   L=(.69*hot+.17*cloud+.22*edge)*(.91+.09*sin(x*8.9+t*.42));
   c=palette(L);
 }else if(variant==4){
   // Diagonal optical fog: upper-left light, broad blurry parallel streaks.
   float axis=y-.64*x+.045*sin(t*.55);
   float envelope=exp(-pow((x+.10)/.70,2.)-pow((y+.06)/.67,2.));
   float ribbons=g(axis+.08,.13)*.23+g(axis-.13,.11)*.24+g(axis-.36,.14)*.15;
   L=(.79*envelope+ribbons*exp(-x*2.2))*exp(-y*.53)+.12*g(x-.1,.28)*g(y-.05,.19);
   c=palette(L);
 }else if(variant==5){
   // Central descending spike, lateral bright top rim and irregular caustics.
   float dx=x-(.50+.016*sin(t*.53)),w=.041+.145*exp(-y*5.2);
   float spear=exp(-pow(dx/max(.026,w),2.))*exp(-y*2.15);
   float veil=g(dx,.25)*exp(-y*4.8),rim=exp(-y*16.);
   float filament=.5+.5*sin(x*210.+noise(vec2(x*90.,2.))*5.+t*.6);
   float fine=pow(filament,3.5)*(.10+.09*g(dx,.15))*exp(-y*5.);
   L=.81*spear+.18*veil+.30*rim+fine+.18*g(dx,.060)*exp(-y*10.);
   c=palette(L);
 }else if(variant==6){
   // Analytic perspective grid, bevel, shadows and moving reflections. 
   // Tiles are closest at the top and recede into a black vanishing region.
   float depth=1.-y,plane=depth-.17;
   if(plane>.025){
     float inv=1./plane;vec2 world=vec2((x-.50)*2.65*inv,1.50*inv);
     float angle=.30+.018*sin(t*.38);
     world=mat2(cos(angle),-sin(angle),sin(angle),cos(angle))*world+vec2(.18,.08);
     vec2 cell=floor(world),f=fract(world),e=min(f,1.-f);
     float d=min(e.x,e.y),aa=max(fwidth(d)*.65,.002);
     float face=smoothstep(.025-aa,.025+aa,d),bevel=smoothstep(.058-aa,.058+aa,d);
     float outline=g(d-.047,.018)*face;
     float light=g(x-.49-.055*sin(t*.45),.67)*smoothstep(.22,.92,depth);
     float tile=.78+.20*hash(cell);
     float reflection=.52+.48*sin((f.x*.56+f.y*.39)*3.14+t*.4);
     float front=light*(.34+.55*reflection)*tile;
     float shine=outline*light*(.47+.20*sin(t*.6+cell.x*.45));
     L=sat(front*face*(.30+.70*bevel)+shine);
     c=palette(L)*smoothstep(.26,.57,depth);
   }
 }else if(variant>=7&&variant<=10){
   c=glassField(p,variant,elapsed*6.2831853/10.);
 }else if(variant==28){
   float v=sat(frost(p,elapsed,true)*1.54);
   vec3 ink=mix(vec3(.001,.008,.005),vec3(.012,.23,.142),smoothstep(.02,.48,v));
   ink=mix(ink,vec3(.038,.612,.372),smoothstep(.38,.84,v));
   ink=mix(ink,vec3(.54,.995,.741),smoothstep(.8,1.,v));
   float center=1.-.31*g(x-.5,.32)*g(y-.14,.15);
   float grain=(hash(gl_FragCoord.xy*.68)-.5)*.047*smoothstep(.0,.32,v);
   c=(ink+grain)*center*(1.-.33*g(y-.055,.042)-.2*g(y-.19,.052));
 }else if(variant==27){
   // Two refracted crests follow the blue and indigo curves of the SurfAI mark.
   float u=x+.042*sin(t*.81);
   float d=y-.17+.22*sin(4.8*u+.32*sin(t))+.06*cos(u*9.-t*.63);
   float e=y+.01-.14*sin(6.*x-t*.59);
   float left=exp(-5.*(x-.17)*(x-.17)),right=exp(-8.*(x-.91)*(x-.91));
   float crest=g(abs(d),.19)*(.27+.56*smoothstep(-.09,.011,d))+.34*g(abs(d-.003),.013);
   float back=g(abs(e),.115)*.54+.16*g(abs(e+.037),.026);
   vec3 a=vec3(.20,.57,1.)*crest*(.19+.81*left);
   vec3 b=vec3(.26,.21,1.)*back*(.26+.66*right);
   c=(a+b+vec3(.045,.065,.27)*g(y,.48))*exp(-y*2.65);
 }else if(variant==26){
   // Grazing light on the two edges of an angled blade.
   float drift=.055*sin(t*.88);
   float u=x+.57*y+drift;
   float d=u-.72-.11*sin(y*4.+t*.42);
   float band=g(d,.24)*(.15+.85*smoothstep(-.004,.06,d));
   float rim=g(d-.011,.008)*(.47+.22*sin(t+y*3.));
   float bounce=g(d+.073,.08)*.44+g(u-.28,.19)*(.27+.1*cos(t));
   c=vec3((band+rim+bounce+.15*g(x-.56,.53))*exp(-2.75*y));
 }else if(variant==24){
   c=starTrail(p,t);
 }else if(variant==25){
   c=starPleats(p,t);
 }else if(variant==22 || variant==23){
   c=vec3(frost(p,elapsed,variant==23));
 }else if(variant>=15){
   c=streamLight(p,variant,t);
 }else if(variant>=11){
   c=peakMotion(p,variant,elapsed);
 }
 if(starPalette>0)c=starTint(c,p,starPalette);
 c*=1.-smoothstep(.42,.98,y);
 float dither=(hash(gl_FragCoord.xy)-.5)/255.;
 c+=dither*smoothstep(.001,.035,max(c.r,max(c.g,c.b)));
 outColor=vec4(clamp(c,0.,1.),1.);
}`;
const MODES={original:0,rays:1,ceiling:2,horizon:3,mist:4,peak:5,planes:6,auroraGlass:7,violetGlass:8,redShift:9,amberGlass:10,peakBreath:11,peakDrift:12,peakPulse:13,peakTwin:14,orbit:15,duet:16,silk:17,dawn:18,spectrum:19,ice:20,graphite:21,frost:22,frostDark:23,trail:24,pleats:25,edge:26,surf:27,lolzFrost:28};
class PortfolioMeshGradient extends HTMLElement{
 static observedAttributes=['mode'];
 active=0;visible=false;raf=0;timer=0;rest=0;clock=0;last=0;lost=false;dirty=true;
 reduced=matchMedia('(prefers-reduced-motion: reduce)');
 connectedCallback(){
  if(this.canvas)return;
  this.canvas=document.createElement('canvas');this.canvas.setAttribute('aria-hidden','true');this.append(this.canvas);
  this.shell=this.closest('.zx-exp');this.selectMode(this.getAttribute('mode'));
  // Compile and draw once behind the film. Keep that frame through the cover zoom.
  const film=this.shell?.querySelector('dialog.case-intro[open]');
  if(film){
   this.held=true;
   this.curtain=new MutationObserver(()=>{
    if(film.isConnected && film.open)return;
    this.curtain.disconnect();
    this.resume=setTimeout(()=>{this.held=false;this.kick()},film.classList.contains('film-scan')?520:0);
   });
   this.curtain.observe(film.parentElement,{childList:true});
   this.curtain.observe(film,{attributes:true,attributeFilter:['open']});
  }
  this.onScroll=()=>{if(!this.visible)return;this.nativeScrolling=true;this.stop();clearTimeout(this.rest);this.rest=setTimeout(()=>{this.nativeScrolling=false;this.kick()},145)};
  this.onReduced=()=>{this.dirty=true;this.kick(true)};
  this.onVisibility=()=>document.hidden?this.stop():this.kick();
  this.onLost=e=>{e.preventDefault();this.lost=true;this.stop();this.removeAttribute('data-ready')};
  this.onRestored=()=>{this.lost=false;this.gl=null;this.program=null;this.dirty=true;this.kick(true)};
  this.canvas.addEventListener('webglcontextlost',this.onLost);this.canvas.addEventListener('webglcontextrestored',this.onRestored);
  window.addEventListener('scroll',this.onScroll,{passive:true});
  document.addEventListener('visibilitychange',this.onVisibility);this.reduced.addEventListener('change',this.onReduced);
  this.scrollObserver=new MutationObserver(()=>{if(this.shell?.hasAttribute('data-zx-moving'))this.stop();else this.kick()});
  if(this.shell)this.scrollObserver.observe(this.shell,{attributes:true,attributeFilter:['data-zx-moving']});
  this.io=new IntersectionObserver(([e])=>{this.visible=e.isIntersecting;if(this.visible)this.kick(true);else this.stop()},{threshold:0});this.io.observe(this);
  this.ro=new ResizeObserver(()=>{if(this.resize())this.dirty=true;this.kick(true)});this.ro.observe(this);
 }
 init(){
  if(this.program)return true;if(this.lost||this.failed)return false;
  const gl=this.canvas.getContext('webgl2',{alpha:false,antialias:false,powerPreference:'low-power',depth:false,stencil:false,preserveDrawingBuffer:true});
  if(!gl){this.failed=true;this.dataset.renderer='fallback';return false}
  const compile=(type,src)=>{const sh=gl.createShader(type);gl.shaderSource(sh,src);gl.compileShader(sh);if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS)){console.error(gl.getShaderInfoLog(sh));gl.deleteShader(sh);return null}return sh};
  const vs=compile(gl.VERTEX_SHADER,VS),fs=compile(gl.FRAGMENT_SHADER,FS);
  if(!vs||!fs){this.failed=true;this.dataset.renderer='fallback';return false}
  const program=gl.createProgram();gl.attachShader(program,vs);gl.attachShader(program,fs);gl.linkProgram(program);gl.deleteShader(vs);gl.deleteShader(fs);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS)){console.error(gl.getProgramInfoLog(program));this.failed=true;this.dataset.renderer='fallback';return false}
  this.gl=gl;this.program=program;this.vao=gl.createVertexArray();
  this.u=Object.fromEntries(['resolution','elapsed','variant','starPalette'].map(k=>[k,gl.getUniformLocation(program,k)]));
  const info=gl.getExtension('WEBGL_debug_renderer_info');
  this.software=!!info&&/swiftshader|llvmpipe|software/i.test(gl.getParameter(info.UNMASKED_RENDERER_WEBGL));
  this.dataset.renderer='webgl2';this.resize();return true;
 }
 resize(){
  if(!this.canvas)return false;const w=this.clientWidth,h=this.clientHeight;if(!w||!h)return false;
  const max=this.software?920000:1900000,dpr=Math.min(devicePixelRatio||1,1.15,Math.sqrt(max/(w*h)));
  const cw=Math.max(1,Math.round(w*dpr)),ch=Math.max(1,Math.round(h*dpr));
  if(this.canvas.width===cw&&this.canvas.height===ch)return false;
  this.canvas.width=cw;this.canvas.height=ch;return true;
 }
 selectMode(value){
  const [mode,tint]=(value||'').split(':');
  this.active=MODES[mode]||0;
  this.tint=['','coral','amber','petrol','duo','cyan'].indexOf(tint);
 }
 attributeChangedCallback(_n,_o,value){
  this.selectMode(value);this.clock=0;this.last=0;this.dirty=true;
  if(!this.active){this.stop();this.removeAttribute('data-ready');return}this.kick(true)
 }
 canAnimate(){return !this.held&&this.canvas&&this.active&&this.visible&&!document.hidden&&!this.lost&&!this.nativeScrolling&&!this.shell?.hasAttribute('data-zx-moving')}
 kick(force=false){
  if(!this.canvas||!this.active||!this.visible||document.hidden||this.lost||this.raf||this.timer)return;
  if(!force&&!this.canAnimate())return;if(this.reduced.matches&&!this.dirty&&!force)return;
  this.raf=requestAnimationFrame(this.draw)
 }
 stop(){if(this.raf)cancelAnimationFrame(this.raf);if(this.timer)clearTimeout(this.timer);this.raf=this.timer=0;this.last=0;if(this.dataset.animating!=='false')this.dataset.animating='false'}
 draw=(now)=>{
  this.raf=0;if(!this.canvas||!this.active||!this.visible||document.hidden||this.lost||!this.init())return;
  const animating=this.canAnimate()&&!this.reduced.matches;
  if(!animating&&!this.dirty)return;
  if(this.last&&animating)this.clock+=Math.min(.085,(now-this.last)/1000);this.last=animating?now:0;
  const gl=this.gl;gl.viewport(0,0,this.canvas.width,this.canvas.height);gl.useProgram(this.program);gl.bindVertexArray(this.vao);
  gl.uniform2f(this.u.resolution,this.canvas.width,this.canvas.height);gl.uniform1f(this.u.elapsed,this.reduced.matches?0:this.clock);gl.uniform1i(this.u.variant,this.active);gl.uniform1i(this.u.starPalette,this.tint);gl.drawArrays(gl.TRIANGLES,0,3);
  this.dirty=false;if(!this.hasAttribute('data-ready'))this.setAttribute('data-ready','');
  const a=animating?'true':'false';if(this.dataset.animating!==a)this.dataset.animating=a;
  this.dataset.phase=String(Math.round(this.clock*1000));
  if(animating && !this.software && (this.active===22 || this.active===23)) this.kick();
  else if(animating)this.timer=setTimeout(()=>{this.timer=0;this.kick()},this.software?41:26);
 };
 disconnectedCallback(){
  this.curtain?.disconnect();clearTimeout(this.resume);this.held=false;
  this.stop();clearTimeout(this.rest);this.io?.disconnect();this.ro?.disconnect();this.scrollObserver?.disconnect();
  window.removeEventListener('scroll',this.onScroll);document.removeEventListener('visibilitychange',this.onVisibility);this.reduced.removeEventListener('change',this.onReduced);
  this.canvas?.removeEventListener('webglcontextlost',this.onLost);this.canvas?.removeEventListener('webglcontextrestored',this.onRestored);
  if(this.gl){if(this.program)this.gl.deleteProgram(this.program);if(this.vao)this.gl.deleteVertexArray(this.vao)}
  this.canvas?.remove();this.canvas=null;this.gl=null;this.program=null;
 }
}
if(!customElements.get('portfolio-mesh-gradient'))customElements.define('portfolio-mesh-gradient',PortfolioMeshGradient);

