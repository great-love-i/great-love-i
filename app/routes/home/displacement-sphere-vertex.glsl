#define PHONG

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
