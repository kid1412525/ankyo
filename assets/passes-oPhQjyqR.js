import{Dn as e,L as t,Zt as n,ct as r,f as i,fn as a,ln as o,o as s,p as c,tt as l}from"./glsl-TFGc4PxR.js";var u=new c;u.setAttribute(`position`,new i(new Float32Array([-1,-1,0,3,-1,0,-1,3,0]),3)),u.boundingSphere=new a(new e,1e9);var d=new r(-1,1,1,-1,0,1),f=`precision highp float; in vec3 position; out vec2 vUv; void main(){ vUv=position.xy*.5+.5; gl_Position=vec4(position.xy,0.,1.); }`,p=class{constructor(e,r,i,a={}){this.scene=new o,this.mat=new n({name:e,glslVersion:t,vertexShader:f,fragmentShader:s+r,uniforms:i,depthTest:!1,depthWrite:!1,blending:0,...a}),this.u=this.mat.uniforms;let c=new l(u,this.mat);c.frustumCulled=!1,this.scene.add(c),this.scene.matrixWorldAutoUpdate=!1}render(e,t,n=0){e.setRenderTarget(t,n),e.render(this.scene,d)}},m=`
in vec2 vUv; out vec4 o; uniform sampler2D tCol,tVel,tDep,tHist; uniform vec4 uIn,uOut; uniform vec2 uInS,uJit; uniform float uReset, uSharpH, uPulse; /* uPulse=発砲の光がこのコマで変わった量 */
vec3 enc(vec3 c){ c=max(c,0.); float m=max(c.r,max(c.g,c.b)); c/=1.+m; return vec3(dot(c,vec3(.25,.5,.25)),dot(c,vec3(.5,0.,-.5)),dot(c,vec3(-.25,.5,-.25))); }
vec3 dec(vec3 y){ float t=y.x-y.z; vec3 c=vec3(t+y.y,y.x+y.z,t-y.y); c=max(c,0.); float m=min(max(c.r,max(c.g,c.b)),.996); return c/(1.-m); }
vec3 hist(vec2 uv){ // Catmull-Rom 5点
  vec2 p=uv*uOut.xy, c=floor(p-.5)+.5, f=p-c; vec2 w0=f*(-.5+f*(1.-.5*f)), w1=1.+f*f*(-2.5+1.5*f), w2=f*(.5+f*(2.-1.5*f)), w3=f*f*(-.5+.5*f); vec2 w12=w1+w2, t0=(c-1.)*uOut.zw, t3=(c+2.)*uOut.zw, t12=(c+w2/w12)*uOut.zw;
#ifdef LOW
  return enc(textureLod(tHist,uv,0.).rgb);
#endif
  vec4 r=vec4(0); 
  #define S(u,v,w) { float q=w; r+=vec4(enc(texture(tHist,vec2(u,v)).rgb),1.)*q; }
  S(t12.x,t0.y,w12.x*w0.y) S(t0.x,t12.y,w0.x*w12.y) S(t12.x,t12.y,w12.x*w12.y) S(t3.x,t12.y,w3.x*w12.y) S(t12.x,t3.y,w12.x*w3.y)
  return r.rgb/r.w; }
/* 履歴のアルファに、次のコマのための覚え書きを入れる。符号（負）=手もとの銃だった / 整数の部分-1=履歴を捨てた後の、残りの取り直しのコマ数 0..3 / 小数の部分=まわりの平均の明るさ（平方根） */
float memo(float y,float left,bool gun){ float v=1.+left+min(sqrt(max(y,0.)),.995); return gun?-v:v; }
void main(){
  vec2 c=vUv*uIn.xy+uJit; ivec2 ic=ivec2(floor(c)); ivec2 mx=ivec2(uIn.xy)-1;
  vec3 m1=vec3(0),m2=vec3(0),cur=vec3(0),mn=vec3(9),mxc=vec3(-9); float ws=0.,bd=2.,st=0.; ivec2 bp=ic; float bw=0.,re=0.;
  for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){
#ifdef LOW
    if(x*y!=0) continue; /* 軽量は十字の5点だけ */
#endif
    ivec2 q=clamp(ic+ivec2(x,y),ivec2(0),mx); vec4 s4=texelFetch(tCol,q,0); re=max(re,1.-s4.a); st+=max(s4.a-1.,0.); vec3 s=enc(s4.rgb); vec2 d=vec2(ic+ivec2(x,y))+.5-c; float w=exp(-2.4*dot(d,d)); cur+=s*w; ws+=w; bw=max(bw,w); m1+=s; m2+=s*s; mn=min(mn,s); mxc=max(mxc,s); float z=texelFetch(tDep,q,0).r; if(z<bd){bd=z;bp=q;} }
  cur/=ws;
#ifdef LOW
  m1/=5.; m2/=5.;
#else
  m1/=9.; m2/=9.;
#endif
  vec3 sd=sqrt(max(m2-m1*m1,0.)); vec4 v=texelFetch(tVel,bp,0); vec2 huv=vUv-v.xy;
  bool off=any(lessThan(huv,vec2(0)))||any(greaterThan(huv,vec2(1)))||uReset>.5; bool gun=v.z>.8; if(off){ o=vec4(dec(cur),memo(m1.x,0.,gun)); return; }
  // 光が急に変わった所（発砲・着弾・爆発）: 履歴を捨てたり、まわりの色の幅へ切り詰めたりすると、1コマ分の粒や、前の光の点々が残る。まわりの平均の明るさの比で履歴ごと明るさを合わせ、きめはそのまま使う
  float pa=texelFetch(tHist,clamp(ivec2(huv*uOut.xy),ivec2(0),ivec2(uOut.xy)-1),0).a,pv=abs(pa)-1.,left=max(floor(pv),0.),py=pv-left; py*=py;
  float lk=smoothstep(1.,2.,abs(m1.x-py)/(mix(.42,.08,uPulse)*sd.x+.10*max(m1.x,py)+.003)); bool bare=!gun&&pa<0.; /* bare=手もとの銃がどいて、いま見えた所（履歴は銃の色） */
  vec3 h=hist(huv)*mix(1.,clamp((m1.x+.002)/(py+.002),.06,8.),lk); float sp=length(v.xy*uOut.xy); float g=mix(1.35,.9,clamp(sp*.05,0.,1.)); vec3 lo=max(m1-g*sd,mn),hi=min(m1+g*sd,mxc); vec3 hc=clamp(h,lo,hi);
  // 間引いて透けさせた面（踏み板・網）は、動いている間だけ3×3の平均を使う。間引きの並び（ign）は3×3で均等なので、平均はほとんどちらつかない
  cur=mix(cur,m1,clamp(st*.28,0.,1.)*smoothstep(.4,3.,sp)*.85);
  // 履歴がはみ出した分を中心へ寄せる
  vec3 e=(hi-lo)*.5+1e-5, cn=(hi+lo)*.5, dl=h-cn, t=abs(dl/e); float mt=max(t.x,max(t.y,t.z)); hc=mt>1.?cn+dl/mt:h;
  cur=mix(cur,m1,smoothstep(1.3,3.5,mt)*.62); // 履歴を使えない所（動いて新しく見えた所）は、周りの画素でならして粒の荒れを抑える
  float a=mix(.075,.16,clamp(sp*.08,0.,1.))*mix(.55,1.,bw); if(v.z>.5) a=max(a,mix(.14,.34,clamp(sp*.15,0.,1.)));
  a=max(a,clamp(re,0.,1.)*.8); float flick=clamp(abs(cur.x-hc.x)/max(max(cur.x,hc.x),.12),0.,1.); a*=mix(1.,.72,flick*(1.-clamp(sp*.2,0.,1.)));
  if(bare){ left=4.; cur=mix(cur,m1,.6); } if(left>.5){ a=max(a,left>3.5?1.:1./(5.-left)); left-=1.; } /* 取り直し: 1コマ目はまわりとならした今の絵だけ、続く3コマは同じ重みで平均する */
  o=vec4(dec(mix(hc,cur,a)),memo(m1.x,left,gun));
}`,h=`
in vec2 vUv; out vec3 o; uniform sampler2D tSrc; uniform vec4 uSrc; uniform float uFirst;
vec3 S(vec2 d){ return min(textureLod(tSrc,vUv+d*uSrc.zw,0.).rgb,vec3(60.)); } float k(vec3 c){ return uFirst>.5?1./(1.+max(c.r,max(c.g,c.b))):1.; }
void main(){ vec3 a=S(vec2(-2,-2)),b=S(vec2(0,-2)),c=S(vec2(2,-2)),d=S(vec2(-2,0)),e=S(vec2(0)),f=S(vec2(2,0)),g=S(vec2(-2,2)),h=S(vec2(0,2)),i=S(vec2(2,2)),j=S(vec2(-1,-1)),l=S(vec2(1,-1)),m=S(vec2(-1,1)),n=S(vec2(1,1));
  vec3 g0=(j+l+m+n)*.25,g1=(a+b+d+e)*.25,g2=(b+c+e+f)*.25,g3=(d+e+g+h)*.25,g4=(e+f+h+i)*.25; float w0=.5*k(g0),w1=.125*k(g1),w2=.125*k(g2),w3=.125*k(g3),w4=.125*k(g4); o=(g0*w0+g1*w1+g2*w2+g3*w3+g4*w4)/(w0+w1+w2+w3+w4); }`,g=`
in vec2 vUv; out vec4 o; uniform sampler2D tSrc; uniform vec4 uSrc; uniform float uW;
void main(){ vec2 d=uSrc.zw; vec3 c=texture(tSrc,vUv).rgb*4.; c+=(texture(tSrc,vUv+vec2(d.x,0)).rgb+texture(tSrc,vUv-vec2(d.x,0)).rgb+texture(tSrc,vUv+vec2(0,d.y)).rgb+texture(tSrc,vUv-vec2(0,d.y)).rgb)*2.; c+=texture(tSrc,vUv+d).rgb+texture(tSrc,vUv-d).rgb+texture(tSrc,vUv+vec2(d.x,-d.y)).rgb+texture(tSrc,vUv+vec2(-d.x,d.y)).rgb; o=vec4(c/16.,uW); }`,_=`
in vec2 vUv; out vec4 o; uniform sampler2D tCol,tDep,tVel; uniform vec4 uIn,uOut; uniform float uK;
float coc(vec2 uv){ ivec2 q=clamp(ivec2(uv*uIn.xy),ivec2(0),ivec2(uIn.xy)-1); float d=texelFetch(tDep,q,0).r; if(d>.0199||texelFetch(tVel,q,0).z<.8) return 0.; float z=.12/(12.-d*50.*11.99); return clamp((1./z-2.6)/6.4,0.,1.)*uK; }
void S(vec2 d, inout vec4 s){ vec2 u=vUv+d*uOut.zw; float c=coc(u); s+=vec4(min(textureLod(tCol,u,0.).rgb,vec3(30.))*c,c); }
void main(){ vec4 s=vec4(0); S(vec2(-1,-1),s); S(vec2(1,-1),s); S(vec2(-1,1),s); S(vec2(1,1),s); o=s.a>1e-4?vec4(s.rgb/s.a,s.a*.25):vec4(0); }`,v=`
in vec2 vUv; out vec4 o; uniform sampler2D tSrc; uniform vec4 uSrc; uniform float uR; const int N=18;
void main(){ vec4 c=textureLod(tSrc,vUv,0.); vec3 s=c.rgb*step(.01,c.a); float w=step(.01,c.a),q=c.a*c.a*w,mx=c.a; float a=0.;
  for(int i=1;i<=N;i++){ float r=sqrt(float(i)/float(N)); a+=2.399963; vec4 t=textureLod(tSrc,vUv+vec2(cos(a),sin(a))*r*uR*uSrc.zw,0.); float k=smoothstep(-.16,.10,t.a-r*.92)*step(.01,t.a); s+=t.rgb*k; w+=k; q+=t.a*t.a*k; mx=max(mx,t.a*k); }
  if(w<.001){ o=vec4(0); return; } float al=clamp(w/max(float(N+1)*q/w,1.),0.,1.)*smoothstep(.06,.26,mx); o=vec4(s/w,al); }`,y=`
in vec2 vUv; out vec4 o; uniform sampler2D tSrc,tPrev; uniform float uDt,uSnap; uniform vec4 uRange;
void main(){ float s=0.,w=0.; for(int y=0;y<6;y++)for(int x=0;x<10;x++){ vec2 u=(vec2(x,y)+.5)/vec2(10.,6.); vec3 c=textureLod(tSrc,u,0.).rgb; float l=log2(max(dot(c,vec3(.2126,.7152,.0722)),1e-4)); vec2 q=u-.5; float k=exp(-dot(q,q)*3.); s+=clamp(l,-7.,2.5)*k; w+=k; } float L=exp2(s/w); float t=clamp(uRange.z/pow(L,uRange.w),uRange.x,uRange.y); float p=texelFetch(tPrev,ivec2(0),0).r; float sp=t>p?1.1:3.2; float r=uSnap>.5||!(p>0.)?t:p+(t-p)*(1.-exp(-uDt*sp)); o=vec4(r,L,0.,1.); }`,b=`
in vec2 vUv; out vec4 o; uniform sampler2D tCol,tBloom,tLum,tDirt,tNear; uniform vec4 uOut; uniform float uNear,uTime,uExp,uGamma,uSharp,uHurt,uLow,uGrain,uBloom,uDead,uCA,uFlash,uFade; uniform vec3 uTint; uniform vec4 uLook; // uLook: コントラスト, 影の締まり, 影の青み
float h12(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
vec3 tm(vec3 c){ c=c/(1.+max(c.r,max(c.g,c.b))); return c; } vec3 itm(vec3 c){ return c/max(1.-max(c.r,max(c.g,c.b)),.003); }
// AgX（色が飛ぶ時に自然に白へ抜ける曲線）
vec3 agx(vec3 c){ const mat3 I=mat3(.842479062253094,.0423282422610123,.0423756549057051,.0784335999999992,.878468636469772,.0784336,.0792237451477643,.0791661274605434,.879142973793104); c=I*c; c=clamp(log2(max(c,1e-10)),-12.47393,4.026069); c=(c+12.47393)/16.5; vec3 x2=c*c,x4=x2*x2; return 15.5*x4*x2-40.14*x4*c+31.96*x4-6.868*x2*c+.4298*x2+.1191*c-.00232; }
vec3 agxInv(vec3 c){ const mat3 O=mat3(1.19687900512017,-.0528968517574562,-.0529716355144438,-.0980208811401368,1.15190312990417,-.0980434501171241,-.0990297440797205,-.0989611768448433,1.15107367264116); return O*c; }
void main(){
  vec2 q=vUv-.5; float r2=dot(q,q); vec2 px=uOut.zw; vec3 e;
  vec2 ca=q*r2*uCA; e.r=texture(tCol,vUv+ca).r; e.g=texture(tCol,vUv).g; e.b=texture(tCol,vUv-ca).b;
  { // 輪郭を少し起こす（明るさの範囲内に収める）
    vec3 a=tm(texture(tCol,vUv+vec2(0,-px.y)).rgb),b=tm(texture(tCol,vUv+vec2(0,px.y)).rgb),c=tm(texture(tCol,vUv+vec2(px.x,0)).rgb),d=tm(texture(tCol,vUv-vec2(px.x,0)).rgb),m=tm(e); vec3 mn=min(min(a,b),min(c,d)),mx=max(max(a,b),max(c,d)); vec3 hm=min(mn,m)/(4.*max(mx,m)+1e-4), hx=(1.-max(mx,m))/(4.*min(mn,m)-4.+1e-4); float k=max(-.1875,min(max(max(-hm.r,hx.r),max(max(-hm.g,hx.g),max(-hm.b,hx.b))),0.))*uSharp; m=(m+k*(a+b+c+d))/(1.+4.*k); e=itm(clamp(m,0.,.996)); }
  if(uNear>0.){ vec4 nb=textureLod(tNear,vUv,0.); e=mix(e,nb.rgb,nb.a); }
  vec3 bl=texture(tBloom,vUv).rgb; float dirt=texture(tDirt,vUv).r; e=mix(e,bl,uBloom)+bl*dirt*uBloom*1.6;
  float ex=texelFetch(tLum,ivec2(0),0).r*uExp; e*=ex; e*=1.-r2*.62; e+=uFlash*vec3(1.,.93,.82);
  vec3 c=agx(e);
  // 色の方向づけ: 影はわずかに青緑、光はわずかに暖かく。コントラストを足す
  c=pow(max(c,0.),vec3(uLook.x)); { vec3 s=min(c,vec3(1.)); c=mix(c,s*s*(3.-2.*s),uLook.y); } float l=dot(c,vec3(.2126,.7152,.0722)); c=mix(vec3(l),c,1.18); c+=mix(vec3(-.004,.003,.006),vec3(.008,.003,-.006),smoothstep(0.,.7,l))*uTint*uLook.z;
  c=max(agxInv(c),0.); // ここで sRGB 相当の値
  l=dot(c,vec3(.2126,.7152,.0722)); c=mix(c,vec3(l)*vec3(.92,.96,1.),uLow*.55+uDead*.8); float ed=smoothstep(.12,.62,r2*1.5); c=mix(c,vec3(.32,.02,.01)*(.4+l),ed*uHurt); c*=1.-uLow*.35*ed; c*=1.-uDead*.55;
  c=pow(max(c,0.),vec3(uGamma)); float n=h12(gl_FragCoord.xy+fract(uTime*7.13)*917.)+h12(gl_FragCoord.xy*1.37+fract(uTime*3.7)*533.)-1.; c+=n*(uGrain*(1.-l*.7)+.0022); c*=1.-uFade; o=vec4(c,1.);
}`;export{v as a,m as c,y as i,g as n,_ as o,b as r,p as s,h as t};