import{a as U,b as P,c as T}from"./chunk-I46N4CIF.js";import{f as _,j as E,l as R,m as z,n as D,o as H}from"./chunk-L5FOZNFJ.js";import{AmbientLight as ne,Color as te,DirectionalLight as ie,LinearSRGBColorSpace as re,Mesh as ae,MeshPhongMaterial as oe,PerspectiveCamera as se,Scene as le,SphereGeometry as ce,UniformsUtils as me,WebGLRenderer as de}from"three";function G(a,i){let r=0;return function(...o){let e=Date.now();e-r>=i&&(a(...o),r=e)}}import{Cache as ee}from"three";ee.enabled=!0;var I=a=>{a?.traverse(i=>{if(i.isMesh)if(i.geometry.dispose(),i.material.isMaterial)O(i.material);else for(let r of i.material)O(r)})},O=a=>{a.dispose();for(let i of Object.keys(a)){let r=a[i];r&&typeof r=="object"&&"minFilter"in r&&(r.dispose(),r.source?.data?.close?.())}},q=a=>{a.dispose()},B=a=>{for(let i of a)i.parent.remove(i)};var N=`#define PHONG

uniform float time;
varying vec2 vUv;
varying float noise;

varying vec3 vViewPosition;

#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>

// Sum of rotated sine waves sampled on the sphere surface.
// Cheap, smooth, and periodic enough for a slowly morphing blob.
float blobField(vec3 p, float t) {
  float n = 0.0;
  n += sin(p.x * 1.7 + t) * cos(p.y * 1.3 - t * 0.8);
  n += sin(p.y * 2.1 + t * 0.6) * cos(p.z * 1.9 + t);
  n += sin(p.z * 1.5 - t * 0.7) * cos(p.x * 2.3 - t * 1.1);
  n += sin((p.x + p.y) * 2.7 - t * 0.5) * cos((p.y + p.z) * 2.2 + t * 0.9);
  return n * 0.25;
}

void main() {

	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>

	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>

	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>

	vViewPosition = - mvPosition.xyz;

	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>

  vUv = uv;

  float coarse = blobField(position * 0.045 + vec3(time * 0.12), time * 0.35);
  float fine = blobField(position * 0.11 - vec3(time * 0.08), time * 0.25);
  noise = coarse * 0.8 + fine * 0.35;

  vec3 displaced = position + normal * (noise * 9.0);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(displaced, 1.0);
}
`,X=`#define PHONG

uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;

uniform float time;
uniform float uLightTheme;
varying vec2 vUv;
varying vec3 newPosition;
varying float noise;

#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>

void main() {

	#include <clipping_planes_fragment>

  vec3 deepTone = vec3(0.01, 0.25, 0.34);
  vec3 rimTone = vec3(0.45, 0.95, 1.0);
  vec3 tint = mix(deepTone, rimTone, smoothstep(-0.4, 1.1, noise + vUv.y * 0.15));
  // Light theme: lift the solid surface so black hero text stays readable over it
  tint = mix(tint, clamp(tint * vec3(1.7, 2.0, 2.1) + vec3(0.08, 0.10, 0.09), 0.0, 1.0), uLightTheme);
  vec4 diffuseColor = vec4(tint, 1.0);
  ReflectedLight reflectedLight = ReflectedLight(vec3(0.0), vec3(0.0), vec3(0.0), vec3(0.0));
  vec3 totalEmissiveRadiance = emissive;

	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>

	// accumulation
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>

	// modulation
	#include <aomap_fragment>

	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;

	// Fresnel rim: bright silhouette edge so the surface reads as solid volume
	float fresnel = pow(1.0 - clamp(dot(normalize(vViewPosition), normal), 0.0, 1.0), 3.0);
	outgoingLight += vec3(0.35, 0.85, 0.95) * fresnel * 0.4;

	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>

  gl_FragColor = vec4(outgoingLight, diffuseColor.a);
}
`;var k={canvas:"sph-canvas",fallback:"sph-fallback"},Y={stiffness:30,damping:20,mass:2};function Se(a=void 0){let i=!1,r=!1,o=_("canvas",{"aria-hidden":"true",class:k.canvas,...a}),e={renderer:null,camera:null,scene:null,lights:null,uniforms:null,material:null,geometry:null,sphere:null},x=E.get(),C=0,f=()=>R.get()||!z.get(),F=P(Y),W=P(Y),b=!1,w,c=null;function y(){!i&&e.renderer&&e.scene&&e.camera&&e.renderer.render(e.scene,e.camera)}function L(){if(!e.scene)return;let n=x;e.uniforms?.uLightTheme&&(e.uniforms.uLightTheme.value=n==="light"?1:0),e.lights&&B(e.lights);let t=new ie(16777215,n==="light"?2.4:2.6),s=new ne(16777215,n==="light"?1.5:.55);t.position.z=200,t.position.x=100,t.position.y=100,e.lights=[t,s],e.lights.forEach(l=>e.scene.add(l)),f()&&y()}function u(){if(!e.renderer||!e.camera||!e.sphere)return;let n=o.parentElement,t=n?.clientWidth||document.documentElement.clientWidth,s=n?.clientHeight||window.innerHeight;if(!t||!s)return;e.renderer.setSize(t,s,!1),e.camera.aspect=t/s,e.camera.updateProjectionMatrix();let l=t/s;l<.7?e.sphere.position.set(14,10,0):l<1.15?e.sphere.position.set(18,14,0):e.sphere.position.set(22,16,0),f()&&y()}let S=G(n=>{let t={x:n.clientX/window.innerWidth,y:n.clientY/window.innerHeight};F.target=t.y/2,W.target=t.x/2},100),m=!1;function p(){let n=f(),t=!i&&!r&&!n&&b;t&&!m?(window.addEventListener("mousemove",S),m=!0):!t&&m&&(window.removeEventListener("mousemove",S),m=!1)}let g=null,d=!1;function M(){let n=f();if(!i&&!r&&!n&&b){if(!d){d=!0;let t,s=0,l=(h=performance.now())=>{if(r)return;if(!e.renderer||!e.scene||!e.camera||!e.sphere){d=!1;return}g=requestAnimationFrame(l);let v=t===void 0?1/60:Math.min((h-t)/1e3,1/30);t=h,C+=v*.05,e.uniforms!==void 0&&e.uniforms!==null&&(e.uniforms.time.value=C),e.sphere.rotation.z+=v*.06,e.sphere.rotation.x=T(F,v),e.sphere.rotation.y=T(W,v),!(h-s<33)&&(s=h,e.renderer.render(e.scene,e.camera))};l()}}else cancelAnimationFrame(g),d=!1,e.renderer&&e.scene&&e.camera&&y()}function j(){let{innerWidth:n,innerHeight:t}=window;try{e.renderer=new de({canvas:o,antialias:!1,alpha:!0,powerPreference:"high-performance"})}catch{i=!0;return}e.renderer.setSize(document.documentElement.clientWidth,t,!1),e.renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.5)),e.renderer.outputColorSpace=re,e.camera=new se(54,n/t,.1,100),e.camera.position.z=52,e.scene=new le,e.material=new oe,e.material.specular=new te(8960972),e.material.shininess=55,e.material.onBeforeCompile=l=>{e.uniforms=me.merge([l.uniforms,{time:{type:"f",value:0},uLightTheme:{value:x==="light"?1:0}}]),l.uniforms=e.uniforms,l.vertexShader=N,l.fragmentShader=X};let s=window.innerWidth<700?72:128;e.geometry=new ce(32,s,s),e.sphere=new ae(e.geometry,e.material),e.sphere.position.z=0,e.scene.add(e.sphere)}if(j(),i)return c=_("div",{"aria-hidden":"true",class:k.fallback}),w={el:c,destroy(){},setIn(){}},{el:c,destroy(){r=!0}};L(),u(),p();let $=H(o,n=>{b=n,u(),p(),M()});M();let A=n=>{n.preventDefault(),!(r||i)&&(i=!0,cancelAnimationFrame(g),d=!1,p(),c=_("div",{"aria-hidden":"true",class:k.fallback}),o.replaceWith(c))};o.addEventListener("webglcontextlost",A);let J=E.subscribe(n=>{x=n,L()}),V=()=>{L(),u(),p(),M()},K=R.subscribe(V),Q=z.subscribe(V),Z=D.subscribe(()=>{u()});return w=U({in:!0,timeout:1200,render:({nodeRef:n})=>(n.current=o,o.dataset.visible="false",o),update:({visible:n})=>{o.dataset.visible=`${n}`}}),{el:o,destroy(){r||(r=!0,cancelAnimationFrame(g),o.removeEventListener("webglcontextlost",A),m&&window.removeEventListener("mousemove",S),$(),J(),K(),Q(),Z(),w?.destroy(),I(e.scene),e.renderer&&q(e.renderer))}}}export{Se as createDisplacementSphere};
