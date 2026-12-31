// Texturas PBR 100% procedurais, "cozidas" na GPU no arranque.
// Cada material produz 2 texturas: A = albedo (gama 2.0) + metal/alpha, N = normal.xy + rugosidade + cavidade.
import * as THREE from 'three';
import { PHOTO, PCARD } from './photo.js';
import { insiste } from '../util.js';

export const NOISE = /* glsl */`
precision highp float;
float h21(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
vec2 h22(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));q+=dot(q,q.yzx+33.33);return fract((q.xx+q.yz)*q.zy);}
float vn(vec2 p,vec2 per){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);
 float a=h21(mod(i,per)),b=h21(mod(i+vec2(1,0),per)),c=h21(mod(i+vec2(0,1),per)),d=h21(mod(i+vec2(1,1),per));
 return mix(mix(a,b,f.x),mix(c,d,f.x),f.y);}
float fbm2(vec2 uv,vec2 per,int o){float s=0.,a=.5,n=0.;for(int i=0;i<8;i++){if(i>=o)break;s+=a*vn(uv*per+float(i)*17.3*0.,per);n+=a;a*=.5;per*=2.;}return s/n;}
float fbm(vec2 uv,float per,int o){return fbm2(uv,vec2(per),o);}
float ridge(vec2 uv,float per,int o){float s=0.,a=.5,n=0.;for(int i=0;i<8;i++){if(i>=o)break;s+=a*(1.-abs(2.*vn(uv*per,vec2(per))-1.));n+=a;a*=.5;per*=2.;}return s/n;}
// voronoi repetível: x=F1, y=distância à aresta, zw=id
vec4 vor(vec2 p,vec2 per,float j){vec2 n=floor(p),f=fract(p);vec2 mg=vec2(0),mr=vec2(0);float md=8.;
 for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(x,y);vec2 o=(h22(mod(n+g,per))-.5)*j+.5;vec2 r=g+o-f;float d=dot(r,r);if(d<md){md=d;mr=r;mg=g;}}
 float me=8.;for(int y=-2;y<=2;y++)for(int x=-2;x<=2;x++){vec2 g=mg+vec2(x,y);vec2 o=(h22(mod(n+g,per))-.5)*j+.5;vec2 r=g+o-f;if(dot(mr-r,mr-r)>1e-5)me=min(me,dot(.5*(mr+r),normalize(r-mr)));}
 return vec4(sqrt(md),me,h22(mod(n+mg,per)+7.));}
float crack(vec2 uv,float per,float w){vec2 q=uv+(vec2(fbm(uv,per*2.,4),fbm(uv+.41,per*2.,4))-.5)*.09;vec4 v=vor(q*per,vec2(per),1.);float g=smoothstep(.45,.62,fbm(uv+.7,per*.5+1.,3));return (1.-smoothstep(0.,w*.45,v.y))*g*.55;}
struct S{vec3 a;float h;float r;float m;};
`;
// tijolo reutilizado por outros materiais
const BRICK = /* glsl */`
S brickS(vec2 uv,vec2 grid){vec2 p=uv*grid;p.x+=.5*mod(floor(p.y),2.);vec2 id=mod(floor(p),grid),f=fract(p);
 vec2 e=min(f,1.-f)/grid*grid.x*.9;e.y*=grid.x/grid.y*1.;float n=fbm(uv,14.,5);vec2 d=min(f,1.-f)*vec2(2.,1.)*.5;
 float ed=min(d.x,d.y)+(n-.5)*.08;float b=smoothstep(.035,.10,ed);float rnd=h21(id+3.);
 float g=fbm(uv+rnd,32.,4);vec3 c=mix(vec3(.36,.145,.09),vec3(.47,.24,.15),rnd);c=mix(c,vec3(.16,.09,.07),step(.86,h21(id+9.))*.7);c*=.65+.6*g;
 vec3 mo=vec3(.36,.33,.29)*(.6+.6*g);S s;s.a=mix(mo,c,b);s.h=b*(.62+.16*rnd)+g*.14;s.r=mix(.95,.82,b);s.m=0.;return s;}
`;

const M = {
 plaster: [2.6, `float n=fbm(uv,3.,7),g=fbm(uv+.3,24.,4),st=fbm2(uv,vec2(9.,2.),5);
  vec3 c=mix(vec3(.50,.48,.41),vec3(.60,.58,.50),n);c=mix(c,vec3(.27,.23,.16),smoothstep(.52,.8,st)*.6);
  float k=fbm(uv+.13,3.,7)+(fbm(uv+.5,16.,5)-.5)*.17+(g-.5)*.05;float ce=smoothstep(.648,.656,k),pe=smoothstep(.700,.708,k);S b=brickS(uv,vec2(8.,20.));
  float ed=smoothstep(.625,.65,k)-ce;float cr=crack(uv,4.,.018);vec3 cm=vec3(.30,.27,.225)*(.55+.75*g);cm=mix(cm,b.a*.8,.25+.35*smoothstep(.65,.70,k));vec3 bk=mix(vec3(dot(b.a,vec3(.33))),b.a,.72)*.66;
  c=mix(c,vec3(.64,.61,.53),ed*.35);c*=1.-cr*.7;s.a=mix(mix(c*(.8+.35*g),cm,ce),bk,pe);s.h=mix(mix(.8+g*.05-cr*.25+n*.06,.52+g*.12,ce),b.h*.42,pe);s.r=mix(.88,.96,ce);`],
 paint: [2.6, `float n=fbm(uv,3.,6),g=fbm(uv+.3,30.,4),st=fbm2(uv+.2,vec2(14.,2.),5);vec3 c=vec3(.52,.55,.50)*(.86+.24*n);
  c=mix(c,vec3(.22,.17,.10),smoothstep(.55,.85,st)*.65);float f=fbm(uv+.6,5.,7);float pe=smoothstep(.62,.63,f+g*.02);float ed=smoothstep(.60,.62,f+g*.02)-pe;
  vec3 u=vec3(.40,.38,.34)*(.7+.5*g);float cr=crack(uv,3.,.014);c=mix(c,vec3(.66,.67,.6),ed*.7);s.a=mix(c,u,pe)*(1.-cr*.7);s.h=mix(.8+g*.03,.62+g*.09,pe)-cr*.2;s.r=mix(.52+.2*st,.95,pe);`],
 brick: [2., `s=brickS(uv,vec2(8.,24.));float n=fbm(uv+.5,3.,6);s.a*=mix(1.,.45,smoothstep(.45,.75,n));s.a=mix(s.a,vec3(.42,.40,.36),smoothstep(.62,.8,fbm(uv+.2,6.,6))*.35);`],
 concrete: [3., `float rows=10.;vec2 p=vec2(uv.x,uv.y*rows);float id=floor(p.y);float f=fract(p.y);float r1=h21(vec2(id,3.));
  float jx=fract(uv.x+r1);float grain=fbm2(vec2(uv.x,uv.y),vec2(6.,120.),4);float n=fbm(uv,4.,7),g=fbm(uv,40.,4);
  float gap=1.-smoothstep(0.,.045,min(f,1.-f)+(g-.5)*.03);float vj=1.-smoothstep(0.,.0025,min(jx,1.-jx));gap=max(gap,vj*.8);
  vec2 q=uv*vec2(5.,5.);vec2 qi=mod(floor(q),5.);vec2 c0=fract(q)-.5-(h22(qi)-.5)*.6;float hole=(1.-smoothstep(.022,.034,length(c0)))*step(.72,h21(qi+5.));
  float air=smoothstep(.78,.9,vn(uv*90.,vec2(90.)))*.5;float st=fbm2(uv+.3,vec2(16.,2.),5);
  vec3 c=vec3(.40,.405,.40)*(.62+.5*n)*(.9+.2*r1);c=mix(c,vec3(.56,.56,.54),smoothstep(.55,.8,fbm(uv+.8,7.,5))*.35);c=mix(c,vec3(.17,.155,.13),smoothstep(.5,.8,st)*.65);
  float cr=crack(uv,2.,.012);s.a=c*(1.-gap*.35)*(1.-hole*.8)*(1.-cr*.7)*(.9+.2*grain);s.h=.7+r1*.1+grain*.09+n*.1-gap*.22-hole*.6-air*.16-cr*.3;s.r=.82+.12*n;`],
 stone: [2.4, `vec2 per=vec2(8.,12.);vec2 q=uv*per+(vec2(fbm(uv,8.,4),fbm(uv+.4,8.,4))-.5)*.7;vec4 v=vor(q,per,.85);float g=fbm(uv,30.,5),n=fbm(uv+.2,6.,6);
  float b=smoothstep(.0,.085,v.y+(g-.5)*.07);float dome=1.-pow(1.-clamp(v.y*2.2,0.,1.),2.);vec3 c=mix(vec3(.33,.30,.25),vec3(.46,.42,.34),v.z);c=mix(c,vec3(.25,.25,.24),step(.7,v.w)*.7);
  c*=.55+.75*g;c=mix(c,vec3(.16,.19,.10),smoothstep(.55,.75,n)*.35);c*=.62+.8*fbm(uv+.6,48.,4);vec3 mo=vec3(.27,.24,.20)*(.45+.8*g);s.a=mix(mo,c,b);s.h=b*(.26+.30*dome+.16*v.w)+g*.26+n*.1;s.r=mix(.96,.78,b*n*1.3);`],
 cobble: [2., `vec2 G=vec2(14.,16.);vec2 p=uv*G;p.x+=.5*mod(floor(p.y),2.)+(vn(uv*8.,vec2(8.))-.5)*.35;p.y+=(vn(uv*6.+.3,vec2(6.))-.5)*.5;vec2 id=mod(floor(p),G),f=fract(p)-.5;
  vec2 sz=.41-.07*h22(id);f+=(h22(id+2.)-.5)*.08;float g=fbm(uv,40.,4),n=fbm(uv,4.,6);vec2 d=abs(f)-sz+.13;float dd=length(max(d,0.))+min(max(d.x,d.y),0.)-.13+(g-.5)*.05;
  float b=1.-smoothstep(-.05,.035,dd);float dome=clamp(-dd*4.,0.,1.);float rn=h21(id+4.);vec3 c=mix(vec3(.19,.19,.20),vec3(.34,.32,.30),rn*rn);c*=.6+.7*g;
  vec3 mo=vec3(.09,.08,.065)*(.6+.8*g);s.a=mix(mo,c,b)*(.7+.5*n);s.h=b*(.5+.25*sqrt(dome)+.16*rn)+g*.12;s.r=mix(.95,.58+.2*g,b);`],
 slab: [3., `vec2 G=vec2(4.,5.);vec2 p=uv*G;p.x+=.5*mod(floor(p.y),2.);vec2 id=mod(floor(p),G),f=fract(p);float g=fbm(uv,40.,4),n=fbm(uv,5.,6);vec2 e=min(f,1.-f)/G*4.;float ed=min(e.x,e.y)+(g-.5)*.02;
  float b=smoothstep(.012,.04,ed);float rn=h21(id);float cr=crack(uv,5.,.02);vec3 c=mix(vec3(.30,.29,.27),vec3(.42,.40,.37),rn)*(.6+.65*n)*(.85+.3*g);s.a=mix(vec3(.10,.09,.075),c,b)*(1.-cr*.6);s.h=b*(.6+.12*rn)+g*.12+n*.1-cr*.3;s.r=.72+.2*n;`],
 checker: [2.4, `vec2 G=vec2(8.);vec2 p=uv*G;vec2 id=floor(p),f=fract(p);float g=fbm(uv,50.,3),n=fbm(uv+.6,4.,7);vec2 e=min(f,1.-f);float ed=min(e.x,e.y);float b=smoothstep(.012,.03,ed);
  float k=mod(id.x+id.y,2.);float rn=h21(id);vec3 c=mix(vec3(.50,.48,.42),vec3(.075,.075,.075),k)*(.85+.25*rn);float chip=step(.93,h21(id+8.))*smoothstep(.42,.5,fbm(uv+.2,18.,4));
  c=mix(c,vec3(.24,.19,.13),smoothstep(.42,.75,n)*.6);c=mix(c,vec3(.25,.23,.2)*(.6+g),chip);float cr=crack(uv,4.,.012);s.a=mix(vec3(.09,.08,.065),c,b)*(1.-cr*.5);s.h=b*.7+rn*.03-chip*.3-cr*.15+g*.03;s.r=mix(.9,mix(.20,.62,smoothstep(.3,.7,n)),b*(1.-chip));`],
 walltile: [1.8, `vec2 G=vec2(12.,12.);vec2 p=uv*G;vec2 id=mod(floor(p),G),f=fract(p);float g=fbm(uv,40.,4),n=fbm(uv+.6,3.,7),st=fbm2(uv,vec2(16.,2.),5);vec2 e=min(f,1.-f);float ed=min(e.x,e.y);float miss=step(.955,h21(id+2.))+step(.72,fbm(uv+.23,3.,3))*0.;
  float b=smoothstep(.02,.07,ed)*(1.-miss);float rn=h21(id);vec3 c=vec3(.62,.64,.58)*(.88+.16*rn);c=mix(c,vec3(.30,.23,.13),smoothstep(.45,.85,st)*.7);c=mix(c,vec3(.33,.28,.19),(1.-smoothstep(.02,.18,ed))*.45*n*1.6);float cr=crack(uv,5.,.014);
  s.a=mix(vec3(.23,.21,.17)*(.6+.7*g),c,b)*(1.-cr*.6);s.h=b*.8+rn*.03+g*.03-cr*.12;s.r=mix(.93,.16+.45*smoothstep(.3,.8,n),b);`],
 parquet: [2., `vec2 G=vec2(4.,14.);vec2 p=uv*G;p.x+=h21(vec2(floor(p.y),1.))*4.;vec2 id=vec2(mod(floor(p.x),4.),floor(p.y)),f=fract(p);float rn=h21(id),g=fbm2(uv+rn,vec2(5.,110.),5),n=fbm(uv+.6,4.,7);vec2 e=min(f,1.-f)/G*14.;float ed=min(e.x*.8,e.y);float b=smoothstep(.0,.06,ed);
  vec3 c=mix(vec3(.20,.115,.06),vec3(.33,.20,.11),rn)*(.5+.95*g);c=mix(c,vec3(.10,.08,.06),smoothstep(.45,.75,n)*.75);s.a=c*mix(.25,1.,b);s.h=b*(.65+rn*.12)+g*.16;s.r=mix(.9,mix(.36,.8,smoothstep(.35,.65,n)),b);`],
 planks: [2., `float R=10.;float y=uv.y*R;float id=floor(y),f=fract(y);float rn=h21(vec2(id,2.));float x=fract(uv.x+rn);float g=fbm2(vec2(uv.x,uv.y)+rn,vec2(4.,130.),6),n=fbm(uv,5.,6);
  vec2 kc=vec2(fract(uv.x*3.+rn*5.)-.5,f-.5);vec2 kid=vec2(floor(uv.x*3.+rn*5.),id);float kn=length(kc*vec2(3.2,1.)*1.6);float k=(1.-smoothstep(.12,.26,kn))*step(.62,h21(mod(kid,3.)+id));
  float ring=.5+.5*sin(g*42.+kn*20.*k);float e=min(f,1.-f);float b=smoothstep(.0,.07,e)*smoothstep(0.,.004,min(x,1.-x));
  vec3 c=mix(vec3(.24,.21,.175),vec3(.40,.36,.31),rn)*(.42+.95*g)*(.86+.18*ring);c=mix(c,vec3(.12,.08,.05),k*.75);c=mix(c,vec3(.20,.12,.07),smoothstep(.5,.8,n)*.45);
  float sp=smoothstep(.68,.74,fbm2(uv+.7+rn,vec2(3.,60.),4));s.a=c*mix(.12,1.,b)*(1.-sp*.6);s.h=b*(.55+rn*.2)+g*.24-sp*.3-k*.06;s.r=.84+.1*g;`],
 bark: [1.6, `float g=fbm2(uv,vec2(3.,60.),6),n=fbm(uv,4.,6);float r=ridge(uv*vec2(1.,1.)+vec2(0.,(n-.5)*.05),6.,5);float l=fbm2(uv+vec2(0.,(n-.5)*.1),vec2(2.,24.),5);vec3 c=mix(vec3(.135,.115,.095),vec3(.30,.265,.225),l)*(.5+.85*g);
  float cr=smoothstep(.60,.72,fbm2(uv+.3,vec2(2.,34.),5));c=mix(c,vec3(.42,.38,.32),smoothstep(.55,.8,n)*.3);s.a=c*(1.-cr*.5);s.h=.6+l*.3+g*.2-cr*.35+r*.1;s.r=.88;`],
 paintmetal: [1.4, `float n=fbm(uv,4.,7),g=fbm(uv,60.,3),f=fbm(uv+.37,16.,6);float m=smoothstep(.50,.70,fbm(uv+.21,3.,6));float k=f+(g-.5)*.10+m*.16;float ch=max(smoothstep(.775,.787,k),smoothstep(.765,.78,n+(f-.5)*.35));float ru=max(smoothstep(.72,.785,k),smoothstep(.70,.77,n+(f-.5)*.35));
  float st=fbm2(uv+.5,vec2(26.,2.),6);vec3 c=vec3(.5)*(.84+.24*fbm(uv+.3,8.,5));c*=mix(vec3(1.),vec3(.62,.50,.36),smoothstep(.52,.80,st)*.75);c*=1.-.25*smoothstep(.45,.7,fbm(uv+.8,5.,6));
  vec3 rc=mix(vec3(.10,.050,.028),vec3(.27,.125,.055),fbm(uv+.1,24.,5));s.a=mix(c,mix(c*.55,vec3(.20,.105,.05),.6),(ru-ch*ru)*.7);s.a=mix(s.a,rc,ch);s.h=.7-ch*.13+g*.03*(1.+ch*3.);s.r=mix(.40+.22*fbm(uv+.7,9.,4),.92,ch);s.m=0.;`],
 rust: [1.4, `float n=fbm(uv,4.,7),g=fbm(uv+.3,40.,5);vec3 c=mix(vec3(.14,.065,.035),vec3(.40,.19,.08),smoothstep(.3,.7,g));c=mix(c,vec3(.10,.09,.085),smoothstep(.48,.66,n));s.a=c;s.h=.5+g*.4-n*.1;s.r=mix(.9,.55,smoothstep(.48,.66,n));s.m=smoothstep(.5,.7,n)*.6;`],
 steel: [1.2, `float g=fbm2(uv,vec2(3.,160.),5),n=fbm(uv+.4,5.,6);float sm=smoothstep(.4,.75,n);s.a=vec3(.46,.47,.48)*(.75+.25*g)*(1.-sm*.35);s.h=.5+g*.08;s.r=.26+.22*g+sm*.25;s.m=.9;`],
 gun: [.12, `float g=fbm(uv,50.,4),n=fbm(uv+.4,4.,6);float sc=pow(ridge(uv+vec2(.0,.3),5.,2),26.);s.a=mix(vec3(.095,.098,.108),vec3(.30,.30,.31),clamp(sc*.5+smoothstep(.6,.85,n)*.35,0.,1.));s.h=.5+g*.10-sc*.1;s.r=.30+.16*n+.1*g-sc*.08;s.m=.88;`],
 brass: [.12, `vec2 q=uv*vec2(4.);vec2 w=vec2(fbm(uv,4.,3),fbm(uv+.5,4.,3));float a=0.;for(int i=0;i<3;i++){float fi=float(i);vec2 c=fract(q+vec2(.33*fi,.5*fi)+w*.6)-.5;float r=length(c),t=atan(c.y,c.x);float sp=abs(fract(r*7.-t/6.2832+fi*.3)-.5);a=max(a,(1.-smoothstep(.07,.16,sp))*smoothstep(.5,.38,r)*smoothstep(.03,.08,r));}
  float n=fbm(uv+.4,6.,6);s.a=mix(vec3(.60,.40,.15),vec3(.44,.28,.11),n)*(1.-a*.72);s.h=.7-a*.5+n*.03;s.r=.24+.22*n+a*.2;s.m=1.;`],
 walnut: [.22, `float w=fbm(uv+.2,3.,4);float g=fbm2(uv+vec2(0.,(w-.5)*.16),vec2(2.,46.),6);float r=.5+.5*sin((uv.y+(w-.5)*.35)*6.2832*9.+g*7.);float po=smoothstep(.66,.8,fbm2(uv,vec2(5.,150.),3));vec3 c=mix(vec3(.060,.030,.017),vec3(.185,.095,.050),r*.55+g*.45);s.a=c*(1.-po*.45);s.h=.6+g*.05-po*.12;s.r=.30+.18*w+po*.2;`],
 fabric: [.16, `vec2 G=vec2(36.);vec2 p=uv*G;vec2 f=fract(p)-.5;float k=mod(floor(p.x)+floor(p.y),2.);float th=k>.5?cos(f.y*3.14)*(.6+.4*cos(f.x*3.14)):cos(f.x*3.14)*(.6+.4*cos(f.y*3.14));float n=fbm(uv,4.,5),g=h21(floor(p));s.a=vec3(.50)*(.55+.5*th)*(.8+.35*n)*(.88+.2*g);s.h=th*.7+n*.4;s.r=.93;`],
 leather: [.14, `vec4 v=vor(uv*22.+(vec2(fbm(uv,9.,3),fbm(uv+.4,9.,3))-.5)*1.5,vec2(22.),1.);float n=fbm(uv,4.,6),w=ridge(uv+.2,3.,4);float cr=smoothstep(.0,.16,v.y);s.a=vec3(.5)*(.55+.4*cr)*(.75+.45*n);s.h=cr*.5+n*.4-pow(w,8.)*.4;s.r=.46+.25*n+.12*(1.-cr);`],
 flesh: [.55, `float n=fbm(uv,4.,7),g=fbm(uv+.4,40.,4);float ve=pow(ridge(uv+(vec2(fbm(uv,6.,3))-.5)*.12,4.,3),9.);vec4 v=vor(uv*34.,vec2(34.),1.);float po=smoothstep(.0,.25,v.y);vec3 c=mix(vec3(.46,.40,.355),vec3(.60,.54,.47),n);c=mix(c,vec3(.36,.16,.14),smoothstep(.52,.75,fbm(uv+.7,5.,6))*.65);c=mix(c,vec3(.22,.20,.25),ve*.55);float w=smoothstep(.64,.7,fbm(uv+.15,5.,7));c=mix(c,vec3(.115,.014,.011),w);s.a=c*.78*(.86+.2*g)*(.88+.12*po);s.h=.6+n*.18+ve*.14+po*.05+g*.06-w*.25;s.r=mix(.56,.18,w)+.12*g;`],
 skin: [.24, `float n=fbm(uv,5.,6),g=fbm(uv+.4,60.,3);vec4 v=vor(uv*64.,vec2(64.),1.);float po=smoothstep(.0,.3,v.y);vec3 c=mix(vec3(.40,.285,.215),vec3(.50,.375,.295),n);c=mix(c,vec3(.42,.20,.15),smoothstep(.5,.75,fbm(uv+.7,6.,5))*.45);c*=1.-smoothstep(.55,.8,fbm(uv+.12,3.,6))*.35;s.a=c*(.9+.12*g)*(.92+.08*po);s.h=.6+g*.10+po*.06;s.r=.50+.16*g;`],
 gore: [.4, `vec2 q=uv+(vec2(fbm(uv,5.,4),fbm(uv+.4,5.,4))-.5)*.16;float g=fbm2(q,vec2(5.,30.),5),n=fbm(uv,6.,6);vec4 v=vor(q*7.,vec2(7.),1.);float b=smoothstep(.0,.22,v.y);vec3 c=mix(vec3(.13,.010,.010),vec3(.42,.075,.055),g*b);c=mix(c,vec3(.52,.36,.24),smoothstep(.68,.8,n)*.5);s.a=c;s.h=b*.45+g*.45;s.r=.16+.24*n;`],
 dirt: [4., `float n=fbm(uv,4.,7),g=fbm(uv+.4,60.,4);vec4 v=vor(uv*26.,vec2(26.),1.);float pb=step(.80,v.z)*smoothstep(.02,.22,v.y);vec4 v2=vor(uv*60.,vec2(60.),1.);float p2=step(.75,v2.z)*smoothstep(.08,.26,v2.y);
  vec3 c=mix(vec3(.17,.125,.08),vec3(.33,.26,.175),n)*(.6+.75*g);c=mix(c,mix(vec3(.22,.19,.155),vec3(.34,.31,.265),v.w)*(.6+.6*g),pb*.85);c=mix(c,vec3(.30,.26,.21)*(.6+.6*v2.w),p2*.6);s.a=c;s.h=n*.45+g*.2+pb*.3+p2*.12;s.r=.93;`],
 moss: [4., `float n=fbm(uv,5.,7),g=fbm(uv+.4,90.,4),l=fbm(uv+.2,40.,3);vec4 v=vor(uv*70.,vec2(70.),1.);vec3 c=mix(vec3(.13,.125,.05),vec3(.30,.27,.11),l)*(.5+.95*g);c=mix(c,vec3(.20,.14,.08)*(.6+g),smoothstep(.45,.62,n));c=mix(c,vec3(.42,.30,.12)*(.5+v.w),step(.86,v.z)*smoothstep(.05,.2,v.y)*.8);s.a=c;s.h=n*.3+g*.5+v.y*.3;s.r=.95;`],
 marble: [3., `vec2 G=vec2(3.);vec2 p=uv*G;vec2 id=floor(p),f=fract(p);float rn=h21(id);float n=fbm(uv+rn,4.,7),ve=pow(ridge(uv+rn+(vec2(n)-.5)*.3,3.,5),10.);vec2 e=min(f,1.-f);float b=smoothstep(.003,.012,min(e.x,e.y));float d=fbm(uv+.7,5.,7);vec3 c=mix(vec3(.42,.39,.34),vec3(.52,.49,.43),n)*(.85+.2*rn);c=mix(c,vec3(.17,.15,.13),ve*.7);c=mix(c,vec3(.19,.15,.10),smoothstep(.45,.8,d)*.6);float cr=crack(uv,4.,.01);s.a=c*mix(.25,1.,b)*(1.-cr*.7);s.h=b*.6-cr*.2+n*.03;s.r=mix(.8,.13+.5*smoothstep(.35,.75,d),b);`],
 panel: [2.4, `vec2 G=vec2(2.,3.);vec2 p=uv*G;vec2 id=floor(p),f=fract(p);vec2 e=min(f,1.-f)/G*3.;float ed=min(e.x,e.y);float b=smoothstep(.008,.022,ed);vec2 sc=abs(abs((f-.5)/G*3.)-(.5/G*3.-.07));float bolt=1.-smoothstep(.012,.02,length(sc));float n=fbm(uv,3.,7),g=fbm(uv,60.,3),st=fbm2(uv+.2,vec2(18.,2.),5);vec3 c=vec3(.44,.46,.455)*(.9+.14*h21(id));c=mix(c,vec3(.21,.15,.09),smoothstep(.5,.85,st)*.7);float q=n+(fbm(uv+.6,22.,5)-.5)*.30+(g-.5)*.06+(1.-smoothstep(.0,.10,ed))*.06;float ch=smoothstep(.765,.78,q);c*=1.-.45*smoothstep(.66,.77,q);c=mix(c,vec3(.17,.085,.045)*(.6+g),ch);s.a=c*mix(.12,1.,b)*(1.-bolt*.45);s.h=b*.7+bolt*.12+g*.02-ch*.1;s.r=mix(.36+.3*n,.9,ch);s.m=.15;`],
 plate: [1.2, `vec2 p=uv*12.;vec2 c=floor(p);vec2 f=fract(p)-.5;float k=mod(c.x+c.y,2.);vec2 q=k>.5?vec2(f.x+f.y,f.x-f.y):vec2(f.x-f.y,f.x+f.y);q*=.7071;float d=length(q*vec2(1.,3.6));float b=1.-smoothstep(.26,.38,d);float n=fbm(uv,4.,7),g=fbm(uv,50.,4);float ru=smoothstep(.60,.80,n+(g-.5)*.2);s.a=mix(vec3(.25,.255,.26)*(.8+.3*g)+b*.07,vec3(.20,.10,.05)*(.6+g),ru);s.h=b*.55+g*.08;s.r=mix(.40-b*.1,.9,ru);s.m=mix(.75,.1,ru);`],
 rooftile: [2., `vec2 G=vec2(10.,8.);vec2 p=uv*G;p.x+=.5*mod(floor(p.y),2.);vec2 id=mod(floor(p),G),f=fract(p);float rn=h21(id),g=fbm(uv,40.,4),n=fbm(uv,5.,6);float e=min(f.x,1.-f.x);float b=smoothstep(.0,.06,e)*smoothstep(0.,.08,f.y);vec3 c=mix(vec3(.13,.10,.085),vec3(.28,.17,.12),rn)*(.6+.7*g);c=mix(c,vec3(.16,.18,.09),smoothstep(.55,.75,n)*.6);s.a=c*mix(.2,1.,b);s.h=b*(.2+.6*(1.-f.y))+rn*.1+g*.1;s.r=.8;`],
 paper: [.5, `float n=fbm(uv,4.,6),g=fbm(uv,60.,3);float w=ridge(uv,3.,3);s.a=mix(vec3(.60,.54,.40),vec3(.42,.33,.20),smoothstep(.45,.75,n))*(.9+.15*g);s.h=.5+pow(w,6.)*.4;s.r=.9;`],
 plastic: [.4, `float n=fbm(uv,5.,6),g=fbm(uv,90.,2);s.a=vec3(.5)*(.88+.2*n);s.h=.5+g*.12;s.r=.42+.2*n;`],
};
// texturas com transparência (alpha em A.a)
const C = {
 abeto: `float x=uv.x*2.-1.,y=uv.y;float a=0.;vec3 c=vec3(.03,.035,.015);if(abs(x)<.030*(1.05-y)&&y<.9){a=1.;c=vec3(.13,.085,.05);}
  for(int i=0;i<17;i++){float fi=float(i),t=fi/16.;float yi=.11+.87*t;float s=x<0.?0.:1.;float W=.90*pow(1.-t,.80)*(.72+.42*h21(vec2(fi,3.+s)))+.022;float ax=abs(x);if(ax>W)continue;float u=ax/W;float yc=yi-ax*(.10+.16*h21(vec2(fi,7.+s)))+.02*sin(ax*9.+fi);float jag=vn(vec2(ax*46.+fi*7.,fi),vec2(400.));float j2=vn(vec2(ax*120.,y*90.+fi),vec2(999.));float th=(.052*(1.-u*.75))*(.45+.95*jag);float q=y-yc;if(q<.012*(1.-u)+.006*j2&&q>-th){a=1.;float l=clamp(1.+q/max(th,.004),0.,1.);c=mix(vec3(.022,.030,.013),vec3(.115,.125,.042),l*(.45+.55*j2)*(.55+.45*u));c=mix(c,vec3(.17,.12,.04),step(.86,h21(vec2(fi,9.)))*.5*l);}}s.a=c;s.m=a;s.h=.5;s.r=.9;`,
 betula: `float x=uv.x*2.-1.,y=uv.y;float a=0.;vec3 c=vec3(.2);float w=.02+.012*(1.-y);if(abs(x+.03*sin(y*7.))<w&&y<.8){a=1.;c=vec3(.50,.47,.40)*(.5+.6*step(.35,vn(vec2(1.,y*60.),vec2(99.))));}
  float n=fbm(uv+.2,7.,3),m=vn(uv*vec2(60.,90.),vec2(999.)),k=vn(uv*vec2(26.,40.)+3.,vec2(999.));float d=length(vec2(x*1.12,(y-.60)*2.25));float f=d+(n-.5)*1.05+(m-.5)*.38;if(f<.70&&m+k*.8>.62){a=1.;float l=smoothstep(.75,.1,d)*.35+k*.8;c=mix(vec3(.11,.085,.018),vec3(.46,.27,.045),l*(.55+.45*m));}s.a=c;s.m=a;s.h=.5;s.r=.85;`,
 pine: `vec2 p=uv*2.-1.;float a=0.;vec3 c=vec3(.08,.10,.035);float hh=0.;
  for(int i=0;i<46;i++){float fi=float(i);float t=fi/46.;vec2 b=vec2(0.,-.96+t*1.8);float sd=mod(fi,2.)*2.-1.;float an=sd*(.55+.5*h21(vec2(fi,1.)))*(1.-.35*t);vec2 dir=vec2(sin(an),cos(an));float L=(1.-t*.82)*(.6+.35*h21(vec2(fi,4.)));vec2 q=p-b;float u=dot(q,dir);float d=abs(dot(q,vec2(dir.y,-dir.x)))-.0;
   if(u>0.&&u<L){float s1=u/L;float nw=.15*(1.-s1*.55);float cmb=abs(fract(u*24.+d*9.)-.5)*2.;float ok=step(d,nw*(.35+.65*cmb)*smoothstep(0.,.1,s1));if(ok>.5){a=1.;float l=.5+.6*h21(floor(vec2(u*24.,fi)));c=mix(vec3(.045,.075,.022),vec3(.16,.19,.055),l*(.35+.65*s1));}}if(d<.012&&u>0.&&u<L){a=1.;c=vec3(.10,.065,.035);}}
  if(abs(p.x)<.018&&p.y<.85){a=1.;c=vec3(.12,.08,.045);}s.a=c;s.m=a;s.h=.5;s.r=.85;`,
 leaf: `vec2 p=uv*2.-1.;float a=0.;vec3 c=vec3(.2,.2,.05);for(int i=0;i<90;i++){float fi=float(i);vec2 o=(h22(vec2(fi,2.))*2.-1.);if(length(o)>.92)continue;float an=h21(vec2(fi,5.))*6.28;vec2 q=p-o;q=mat2(cos(an),-sin(an),sin(an),cos(an))*q;float w=.055*(1.-pow(abs(q.x)/.12,2.));if(abs(q.x)<.12&&abs(q.y)<w){a=1.;float l=h21(vec2(fi,8.));c=mix(vec3(.16,.19,.035),vec3(.52,.34,.05),l*l)*(.7+.5*smoothstep(0.,.02,abs(q.y)));}}
  for(int i=0;i<9;i++){float an=float(i)*.7+.2;vec2 d=vec2(cos(an),sin(an));float u=dot(p,d);if(u>0.&&u<.85&&abs(dot(p,vec2(d.y,-d.x)))<.008){a=1.;c=vec3(.14,.10,.06);}}s.a=c;s.m=a;s.h=.5;s.r=.8;`,
 grass: `float a=0.;vec3 c=vec3(.3,.27,.09);for(int i=0;i<38;i++){float fi=float(i);float x0=.12+.76*h21(vec2(fi,1.));float H=.45+.52*h21(vec2(fi,2.));float bn=(h21(vec2(fi,3.))-.5)*.55;if(uv.y<H){float t=uv.y/H;float x=x0+bn*t*t;float w=.013*(1.-t)+.0015;if(abs(uv.x-x)<w){a=1.;float l=h21(vec2(fi,4.));c=mix(vec3(.10,.10,.035),mix(vec3(.36,.29,.13),vec3(.17,.20,.06),l*1.3),t*.9+.1);}}
   if(h21(vec2(fi,9.))>.72){vec2 tp=vec2(x0+bn,H);if(length((uv-tp)*vec2(1.6,.7))<.022){a=1.;c=vec3(.42,.33,.13);}}}s.a=c;s.m=a;s.h=.5;s.r=.9;`,
 blood: `vec2 p=uv*2.-1.;float an=atan(p.y,p.x);float r=length(p);float n=fbm(uv,6.,5);float sp=.42+.22*vn(vec2(an*2.2+9.,1.),vec2(64.))+.25*(n-.5);float a=1.-smoothstep(sp-.045,sp+.02,r);float bo=smoothstep(sp-.20,sp-.02,r);for(int i=0;i<34;i++){float fi=float(i);float t=h21(vec2(fi,2.))*6.283;float R=.45+.5*h21(vec2(fi,3.));float z=.012+.05*pow(h21(vec2(fi,4.)),3.);vec2 d=vec2(cos(t),sin(t));vec2 q=p-d*R;q=vec2(dot(q,d)*.55,dot(q,vec2(-d.y,d.x)));a=max(a,1.-smoothstep(z*.8,z,length(q)));}
  float cg=fbm(uv,14.,4);s.a=mix(vec3(.016,.0014,.0013),vec3(.058,.0046,.0038),smoothstep(.25,.75,n*.6+cg*.4))*mix(1.,.55,bo);s.m=a*mix(1.,.86,bo);s.h=a*.3*(1.-bo*.5)+n*.05+cg*.03;s.r=.08+.22*n+.28*bo;`,
 drag: `float n=fbm2(uv,vec2(26.,2.),5),g=fbm(uv,8.,5);float e=smoothstep(.0,.2,uv.x)*smoothstep(1.,.8,uv.x)*smoothstep(0.,.08,uv.y)*smoothstep(1.,.6,uv.y);float a=smoothstep(.42,.60,n*.7+g*.3+.12*e)*e;s.a=vec3(.045,.004,.0035);s.m=a;s.h=.4;s.r=.28;`,
 hole: `vec2 p=uv*2.-1.;float r=length(p)+(fbm(uv,8.,4)-.5)*.35;s.a=mix(vec3(.012),vec3(.32,.30,.27),smoothstep(.22,.42,r));s.m=1.-smoothstep(.55,.72,r);s.h=smoothstep(.1,.5,r);s.r=.95;`,
 rubble: `float n=fbm(uv,5.,6);vec4 v=vor(uv*16.,vec2(16.),1.);vec2 p=uv*2.-1.;float r=length(p);float a=step(r+(n-.5)*1.2,.72)*step(.35,v.z)*smoothstep(.02,.06,v.y);s.a=mix(vec3(.20,.18,.155),vec3(.42,.38,.33),v.w)*(.6+.7*fbm(uv,40.,3));s.m=a;s.h=smoothstep(0.,.3,v.y);s.r=.94;`,
 web: `vec2 p=uv;float r=length(p),an=atan(p.y,p.x);float k=an/1.5708*7.;float sp=abs(fract(k+.5)-.5)*r;float ln=1.-smoothstep(.0015,.004,sp);float rr=r*(1.+.07*cos((fract(k)-.5)*6.283));float ci=1.-smoothstep(.002,.006,abs(fract(rr*11.)-.5)/11.);s.a=vec3(.5);s.m=max(ln,ci*step(.1,r))*step(r,.97)*step(.45,h21(floor(vec2(k,rr*11.)))+ln);s.h=.5;s.r=.9;`,
};
export const MATS = {};           // nome -> {A,N,scale}
export const CARDS = {};

const VS = `precision highp float;in vec3 position;out vec2 vUv;void main(){vUv=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}`;
let quadScene, quadCam, quad;
export function fsQuad(r, mat, target = null, layer = 0) {
  if (!quadScene) {
    quadScene = new THREE.Scene(); quadCam = new THREE.Camera();
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
    quad = new THREE.Mesh(g); quad.frustumCulled = false; quadScene.add(quad);
  }
  quad.material = mat; r.setRenderTarget(target, layer); r.render(quadScene, quadCam);
}
const src = (body, card) => `${NOISE}${BRICK}
layout(location=0) out vec4 oA;layout(location=1) out vec4 oN;in vec2 vUv;uniform float uTx,uStr;
S surf(vec2 uv){S s;s.a=vec3(.5);s.h=.5;s.r=.8;s.m=0.;${body}return s;}
void main(){S s=surf(vUv);float e=uTx;float hx=surf(vUv+vec2(e,0)).h-surf(vUv-vec2(e,0)).h,hy=surf(vUv+vec2(0,e)).h-surf(vUv-vec2(0,e)).h;
 vec3 n=normalize(vec3(-hx*uStr,-hy*uStr,1.));float cav=clamp(.35+s.h*.95,0.,1.);
 oA=vec4(sqrt(clamp(s.a,0.,1.)),clamp(s.m,0.,1.));oN=vec4(n.xy*.5+.5,clamp(s.r,.04,1.),cav);}`;

// versões limpas: a parede mistura limpo/estragado por máscara de grande escala
M.plaster0 = [M.plaster[0], M.plaster[1].replace('float ce=smoothstep(.648,.656,k),pe=smoothstep(.700,.708,k);', 'k-=.5;float ce=0.,pe=0.;')];
M.paint0 = [M.paint[0], M.paint[1].replace('float f=fbm(uv+.6,5.,7);', 'float f=0.;')];
M.panel0 = [M.panel[0], M.panel[1].replace('float ch=smoothstep(.765,.78,q);', 'float ch=0.;q-=.3;')];
const BIG = new Set(['plaster','paint','plaster0','paint0','panel0','brick','concrete','stone','cobble','slab','checker','walltile','parquet','planks','marble','panel','dirt','moss','bark']);
const STR = { cobble: 9, stone: 8, brick: 6, bark: 8, planks: 6, gun: 1.1, steel: 1.2, walnut: 1.5, flesh: 5, gore: 6, skin: 2.4, fabric: 2.2, leather: 3, checker: 3.5, walltile: 4, brass: 2.6, plaster: 5, plaster0: 5, concrete: 6, dirt: 9, moss: 7, slab: 6, rooftile: 6 };

// --- registo: cada material só ocupa memória gráfica enquanto a zona actual o usa
let R0 = null, SIZE = 768, ANISO = 4, STAMP = 1, DIRTY = false, BUSY = null; const LIST = []; const TEXURL = new URL('../../assets/tex/', import.meta.url);
function define(name, card, w, h, scale, o) {
  const wr = card ? THREE.ClampToEdgeWrapping : THREE.RepeatWrapping; const rt = new THREE.WebGLRenderTarget(w, h, { count: 2, depthBuffer: false, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, wrapS: name === 'forest' ? THREE.RepeatWrapping : wr, wrapT: wr, anisotropy: ANISO });
  const e = { name, card, A: rt.textures[0], N: rt.textures[1], scale: 1 / scale, rt, ok: false, used: 0, pin: false, ...o }; LIST.push(e); (card ? CARDS : MATS)[name] = e;
}
export function defineModel(name, w, h, cut) { if (MATS['mdl_' + name]) return; const k = SIZE < 700 ? .5 : 1; define('mdl_' + name, false, w * k, h * k, 1, { photo: 1, file: name, dir: '../mdl/', metal: -1, cut }); }
export function useTex(e, pin) { if (!e?.rt) return; e.used = STAMP; if (pin) e.pin = true; if (!e.ok) DIRTY = true; }
export const texDirty = () => DIRTY && !BUSY; export const texStats = () => LIST.filter(e => e.ok).map(e => [e.name, e.rt.width * e.rt.height * 8 * 1.33 / 1e6]);
export const newStamp = () => { STAMP++; };
const image = u => insiste(() => new Promise((ok, no) => { const i = new Image(); i.crossOrigin = 'anonymous'; /* há alojamentos que mandam as imagens para outro domínio */ i.onload = () => ok(i); i.onerror = () => no(new Error('imagem ' + u)); i.src = u; }));
const photoTex = async f => { const t = new THREE.Texture(await image(new URL(f, TEXURL).href)); t.flipY = true; t.premultiplyAlpha = false; t.generateMipmaps = false; t.minFilter = t.magFilter = THREE.LinearFilter; t.colorSpace = THREE.NoColorSpace; t.needsUpdate = true; return t; };
const PFS = `precision highp float;layout(location=0) out vec4 oA;layout(location=1) out vec4 oN;in vec2 vUv;uniform sampler2D a,n;uniform float m,u,card,cut;
void main(){vec4 c=texture(a,vUv);if(card>.5){float e=u*2.;float l0=dot(texture(a,vUv-vec2(e,0)).rgb-texture(a,vUv+vec2(e,0)).rgb,vec3(.4)),l1=dot(texture(a,vUv-vec2(0,e)).rgb-texture(a,vUv+vec2(0,e)).rgb,vec3(.4));oA=vec4(pow(c.rgb,vec3(1.1)),c.a);oN=vec4(clamp(vec2(l0,l1)*1.2,-.6,.6)*.5+.5,.82,.55+.45*dot(c.rgb,vec3(.33)));return;}
 float v=clamp(vUv.y,u,1.-u);vec4 q=texture(n,vec2(vUv.x,.5+v*.5));vec4 w=texture(n,vec2(vUv.x,v*.5));oA=vec4(pow(c.rgb,vec3(1.1)),cut>.5?c.a:m<-.5?w.g:m);oN=vec4(q.xy,max(q.z,.04),w.r);}`;
async function fill(e) {
  if (e.photo) {
    const f = (e.dir || '') + (e.file || e.name); const [a, n] = await Promise.all(e.card ? [photoTex(f + '.webp')] : [photoTex(f + '_a.webp'), photoTex(f + '_n.webp')]);
    const m = new THREE.RawShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: VS, fragmentShader: PFS, uniforms: { a: { value: a }, n: { value: n || a }, m: { value: e.metal || 0 }, u: { value: .5 / e.rt.height }, card: { value: e.card ? 1 : 0 }, cut: { value: e.cut ? 1 : 0 } }, depthTest: false, depthWrite: false }); fsQuad(R0, m, e.rt); m.dispose(); a.dispose(); n?.dispose();
  } else {
    const sz = e.rt.width; const m = new THREE.RawShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: VS, fragmentShader: src(e.body, e.card), uniforms: { uTx: { value: 1 / sz }, uStr: { value: (STR[e.name] || 4) * sz / 1024 * 1.6 } }, depthTest: false, depthWrite: false }); fsQuad(R0, m, e.rt); m.dispose();
  }
  e.ok = true; R0.setRenderTarget(null);
}
// pinta o que falta e liberta o que já ninguém usa
export function loadTextures(tick) {
  if (BUSY) return BUSY.then(() => loadTextures(tick));
  BUSY = (async () => { DIRTY = false; for (const e of LIST) if (e.ok && !e.pin && e.used !== STAMP) { e.rt.dispose(); e.ok = false; } const Q = LIST.filter(e => !e.ok && (e.used === STAMP || e.pin)); const n = Q.length; let i = 0; const go = async () => { while (Q.length) { const e = Q.shift(); try { await fill(e); } catch (err) { if (e.tries) throw err; e.tries = 1; Q.push(e); } i++; if (tick) await tick(i / n); } }; await Promise.all([go(), go(), go()]); R0.setRenderTarget(null); })();
  return BUSY.finally(() => { BUSY = null; });
}
const PIN = ['gun', 'walnut', 'steel', 'brass', 'leather', 'fabric', 'cord', 'linen', 'paper', 'plastic', 'paintmetal', 'skin', 'flesh', 'rust', 'planks'], PINC = ['blood', 'drag', 'hole'];
export async function bakeTextures(renderer, size, aniso, tick) {
  R0 = renderer; SIZE = size; ANISO = aniso; const small = new Set(['leather', 'velvet', 'linen', 'cord', 'steel', 'brass', 'moss', 'dirt', 'marble', 'rust', 'paintmetal']);
  for (const k in PHOTO) { const z = small.has(k) ? Math.min(512, size) : size; define(k, false, z, z, PHOTO[k][0], { photo: 1, metal: PHOTO[k][1] }); }
  for (const k in M) if (!PHOTO[k]) { const z = BIG.has(k) ? size : size >> 1; define(k, false, z, z, M[k][0], { body: M[k][1] }); }
  for (const k in PCARD) define(k, true, PCARD[k][0], PCARD[k][1], 1, { photo: 1 }); for (const k in C) { const z = k === 'web' || k === 'hole' ? 256 : 512; define(k, true, z, z, 1, { body: C[k] }); }
  for (const k of PIN) useTex(MATS[k], true); for (const k of PINC) useTex(CARDS[k], true); await loadTextures(tick);
  // ruído genérico RGBA
  const rt = new THREE.WebGLRenderTarget(256, 256, { depthBuffer: false, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping });
  const m = new THREE.RawShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: VS, fragmentShader: `${NOISE}out vec4 o;in vec2 vUv;void main(){o=vec4(fbm(vUv,5.,6),fbm(vUv+.31,9.,5),fbm(vUv+.57,3.,7),h21(floor(vUv*256.)));}`, depthTest: false, depthWrite: false });
  fsQuad(renderer, m, rt); m.dispose(); MATS.noise = { A: rt.texture };
  renderer.setRenderTarget(null);
}
// lê uma textura cozida para um canvas (fundos da interface)
export function texToURL(renderer, name, size = 256, mul = 1, tint = [1, 1, 1]) {
  const rt = new THREE.WebGLRenderTarget(size, size, { depthBuffer: false });
  const m = new THREE.RawShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: VS, uniforms: { a: { value: MATS[name].A }, n: { value: MATS[name].N }, t: { value: new THREE.Vector3(...tint).multiplyScalar(mul) } }, fragmentShader: `precision highp float;in vec2 vUv;out vec4 o;uniform sampler2D a,n;uniform vec3 t;void main(){vec4 c=texture(a,vUv),m=texture(n,vUv);vec2 q=m.xy*2.-1.;float l=.75+dot(q,vec2(-.7,.7))*1.1;c.rgb=c.rgb*c.rgb*t*l*(.4+.6*m.w);o=vec4(pow(c.rgb,vec3(.4545)),1.);}`, depthTest: false });
  fsQuad(renderer, m, rt); m.dispose();
  const px = new Uint8Array(size * size * 4); renderer.readRenderTargetPixels(rt, 0, 0, size, size, px); rt.dispose(); renderer.setRenderTarget(null);
  const c = document.createElement('canvas'); c.width = c.height = size; const x = c.getContext('2d'); const d = x.createImageData(size, size); d.data.set(px); x.putImageData(d, 0, 0);
  return c.toDataURL('image/jpeg', .85);
}
