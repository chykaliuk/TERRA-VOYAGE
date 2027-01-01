varying vec2 vUv;
varying vec3 n,eye;
uniform sampler2D clouds;
uniform float time,vapor,night,light;
void main(){
 vec3 N=normalize(n);
 float l=dot(N,normalize(vec3(-.84,.56,mix(1.48,.085,light))));
 float day=smoothstep(-.19,.25,l)*(1.-night);
 float density=texture2D(clouds,vUv-vec2(time*.00021,0.)).r;
 vec3 color=mix(vec3(.12,.18,.27),vec3(.94,.965,1.)*(.44+.66*sqrt(max(.0,l+.12))),day);
 gl_FragColor=vec4(color,smoothstep(.025,.89,density)*vapor*(.44+.53*day)*smoothstep(0.,.16,dot(N,normalize(eye))));
}
