varying vec2 vUv;
varying vec3 n,eye;
uniform sampler2D daymap,nightmap,clouds,mask,tile0,tile1,tile2,tile3;
uniform vec3 box0,box1,box2,box3;
uniform float time,air,vapor,night,light;
vec3 detail(vec3 base,sampler2D tex,vec3 box){
 if(box.z<=0.) return base;
 vec2 p=vec2(vUv.x*8.,(1.-vUv.y)*4.)-box.xy;
 vec2 edge=min(p,1.-p);
 float w=smoothstep(.0,.022,min(edge.x,edge.y))*box.z;
 if(w>0.) return mix(base,texture2D(tex,vec2(p.x,1.-p.y)).rgb,w);
 return base;
}
void main(){
 vec3 N=normalize(n),V=normalize(eye);
 vec3 sun=normalize(vec3(-.84,.56,mix(1.48,.085,light)));
 float mu=max(0.,dot(N,V)), l=dot(N,sun);
 float lit=smoothstep(-.19,.21,l)*(1.-night);
 vec2 p=vUv;
 vec3 m=texture2D(mask,p).rgb;
 vec3 base=texture2D(daymap,p).rgb;
 base=detail(detail(detail(detail(base,tile0,box0),tile1,box1),tile2,box2),tile3,box3);
 float ocean=1.-smoothstep(.2,.8,m.g);
 float h=texture2D(mask,p+vec2(-.00026,.00034)).r-m.r;
 float diffuse=sqrt(max(.0,l+.12));
 vec3 sea=vec3(.008,.066,.148)+base*vec3(.21,.41,.58);
 vec3 land=base*vec3(1.,.99,1.)+vec3(.0,.018,.036);
 vec3 day=mix(land,sea,ocean)*(.25+.86*diffuse+clamp(h*1.95,-.27,.28));
 float spec=max(dot(N,normalize(V+sun)),0.);
 day+=ocean*vec3(1.,.91,.76)*(.16*pow(spec,36.)+.34*pow(spec,190.));
 vec2 q=p-vec2(time*.00021,0.);
 float shadow=texture2D(clouds,q+vec2(-.001,.001)).r*vapor;
 day*=1.-shadow*.47;
 float glow=max(0.,texture2D(nightmap,p).r-.044);
 vec3 dark=vec3(.003,.012,.034)+day*.105;
 dark+=vec3(1.,.62,.26)*pow(glow,.91)*1.94+vec3(.22,.51,.85)*glow*glow;
 vec3 col=mix(dark,day,lit);
 float rim=1.-mu;
 float scatter=.13+.87*smoothstep(-.55,.7,l);
 col+=air*scatter*(vec3(.18,.405,.72)*pow(rim,2.55)+vec3(.58,.8,1.)*pow(rim,15.));
 gl_FragColor=vec4(col,1.);
}
