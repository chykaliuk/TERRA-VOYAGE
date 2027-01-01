varying vec2 vUv;
varying vec3 n,eye;
void main(){
 vUv=uv;
 n=normalMatrix*normal;
 vec4 p=modelViewMatrix*vec4(position,1.);
 eye=-p.xyz;
 gl_Position=projectionMatrix*p;
}
