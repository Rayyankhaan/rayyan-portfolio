/** GPU physics: one texel per particle, rg = displacement (px), ba = velocity. */
export const simVertex = /* glsl */ `
void main() { gl_Position = vec4(position.xy, 0.0, 1.0); }`;

export const simFragment = /* glsl */ `
precision highp float;
uniform sampler2D uState, uHome;
uniform vec2 uSize, uMouse, uMouseVel;
uniform float uRadius, uActive;
void main() {
  vec2 uv = gl_FragCoord.xy / vec2(textureSize(uState, 0));
  vec4 s = texture2D(uState, uv);
  vec4 h = texture2D(uHome, uv);
  vec2 off = s.rg, vel = s.ba;
  vec2 p = h.xy * uSize + off;
  vec2 d = p - uMouse;
  float dist = length(d);
  float f = smoothstep(uRadius, 0.0, dist) * uActive;
  if (f > 0.0) {
    vec2 dir = d / max(dist, 0.001);
    float speed = min(length(uMouseVel), 60.0);
    vel += dir * f * (1.7 + speed * 0.12) * (0.6 + h.w * 0.8);
    vel += uMouseVel * f * 0.05;
  }
  vel += -off * (0.018 + h.w * 0.014); // spring
  vel *= 0.87;                          // damping
  off += vel;
  gl_FragColor = vec4(off, vel);
}`;

export const statueVertex = /* glsl */ `
attribute vec3 aColor;
attribute vec3 aMeta;
attribute vec2 aRef;
uniform sampler2D uState, uHome;
uniform vec2 uSize;
uniform float uTime, uAssemble, uPoint, uDpr, uPhoto;
varying vec3 vColor;
varying float vAlpha;
void main() {
  vec4 h = texture2D(uHome, aRef);
  vec4 s = texture2D(uState, aRef);
  float seed = h.w;
  float lum = aMeta.x, rim = aMeta.y, face = aMeta.z;

  vec3 home = vec3(h.xy * uSize, h.z * uSize.y);
  float a = clamp(uAssemble * 1.6 - seed * 0.45 - (0.5 - h.y) * 0.15, 0.0, 1.0);
  a = 1.0 - pow(1.0 - a, 3.0);
  float ang = seed * 62.83, rad = uSize.y * (0.35 + fract(seed * 13.7) * 0.9);
  vec3 scatter = vec3(cos(ang) * rad, sin(ang) * rad * 0.8, (fract(seed * 7.3) - 0.5) * uSize.y);
  vec3 p = mix(scatter, home, a);
  p.xy += s.rg;
  p.z += length(s.rg) * 0.55 * (seed - 0.3);
  p.x += sin(uTime * 0.9 + seed * 40.0) * 0.55;
  p.y += cos(uTime * 0.7 + seed * 31.0) * 0.55;

  // Tonal ramp: olive shadows -> pale gold mids -> ivory highlights.
  float t = pow(lum, 0.8);
  vec3 olive = vec3(0.36, 0.40, 0.27), gold = vec3(0.86, 0.72, 0.50), ivory = vec3(0.98, 0.96, 0.90);
  vec3 ramp = mix(olive, gold, smoothstep(0.08, 0.48, t));
  ramp = mix(ramp, ivory, smoothstep(0.5, 0.86, t));
  vec3 col = mix(ramp, min(aColor * 1.15, vec3(1.0)), 0.3 * face);
  float side = smoothstep(-0.1, 0.35, h.x);
  vec3 rimCol = mix(vec3(0.78, 0.95, 0.42), vec3(1.0, 0.55, 0.28), 1.0 - smoothstep(-0.3, 0.05, h.x));
  float rimAmt = rim * (0.55 + 0.45 * side);
  col = mix(col, rimCol, rimAmt);
  vColor = col;

  // Face opacity follows image luminance closely so features stay readable.
  float bodyA = 0.11 + smoothstep(0.02, 0.6, lum) * 0.86;
  float faceA = 0.035 + pow(smoothstep(0.03, 0.75, lum), 1.25) * 0.93;
  vAlpha = mix(bodyA, faceA, face);
  vAlpha = max(vAlpha, rimAmt * 0.8);
  vAlpha *= smoothstep(-0.5, -0.3, h.y);           // dissolve into the floor
  vAlpha *= mix(0.25, 1.0, a) * (1.0 - uPhoto);

  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  gl_Position = projectionMatrix * mv;
  gl_PointSize = uPoint * uDpr * mix(1.15, 0.86, face) * (0.82 + fract(seed * 5.1) * 0.36) * (1.0 + length(s.rg) * 0.006);
}`;

export const statueFragment = /* glsl */ `
precision highp float;
varying vec3 vColor;
varying float vAlpha;
void main() {
  float d = length(gl_PointCoord - 0.5);
  float a = smoothstep(0.5, 0.28, d) * vAlpha;
  if (a < 0.01) discard;
  gl_FragColor = vec4(vColor, a);
}`;

export const planeVertex = /* glsl */ `
varying vec2 vUv;
void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;

/** Dark silhouette that hides the headline and globe behind the body. */
export const occluderFragment = /* glsl */ `
uniform sampler2D uMap; uniform float uOpacity; varying vec2 vUv;
void main() {
  float a = texture2D(uMap, vUv).a;
  gl_FragColor = vec4(0.045, 0.047, 0.040, a * uOpacity * smoothstep(0.0, 0.22, vUv.y));
}`;

export const photoFragment = /* glsl */ `
uniform sampler2D uMap; uniform float uMix, uTime; varying vec2 vUv;
void main() {
  float wave = sin(vUv.y * 38.0 + uTime * 6.0) * 0.018 * sin(uMix * 3.14159);
  vec4 c = texture2D(uMap, vUv + vec2(wave, 0.0));
  float edge = smoothstep(0.0, 0.16, vUv.x) * smoothstep(1.0, 0.84, vUv.x)
             * smoothstep(0.0, 0.2, vUv.y) * smoothstep(1.0, 0.86, vUv.y);
  gl_FragColor = vec4(c.rgb, uMix * edge);
}`;

export const globeVertex = /* glsl */ `
attribute float aSeed;
uniform float uTime, uRadius, uDpr;
varying vec3 vColor; varying float vAlpha;
vec3 hash(vec3 p) {
  p = vec3(dot(p, vec3(127.1,311.7,74.7)), dot(p, vec3(269.5,183.3,246.1)), dot(p, vec3(113.5,271.9,124.6)));
  return -1.0 + 2.0 * fract(sin(p) * 43758.5453);
}
float noise(vec3 p) {
  vec3 i = floor(p), f = fract(p), u = f * f * (3.0 - 2.0 * f);
  float n[8];
  for (int k = 0; k < 8; k++) {
    vec3 o = vec3(float(k & 1), float((k >> 1) & 1), float((k >> 2) & 1));
    n[k] = dot(hash(i + o), f - o);
  }
  return mix(mix(mix(n[0],n[1],u.x), mix(n[2],n[3],u.x), u.y), mix(mix(n[4],n[5],u.x), mix(n[6],n[7],u.x), u.y), u.z);
}
void main() {
  float n = noise(position * 2.2 + vec3(0.0, uTime * 0.12, 0.0));
  vec3 p = position * uRadius * (1.0 + n * 0.28);
  vec4 world = modelMatrix * vec4(p, 1.0);
  vec4 mv = viewMatrix * world;
  gl_Position = projectionMatrix * mv;
  float depth = clamp((world.z - modelMatrix[3].z) / uRadius * 0.5 + 0.5, 0.0, 1.0);
  float side = clamp(position.x * 0.7 + position.y * 0.3 + 0.5, 0.0, 1.0);
  vColor = mix(vec3(1.0, 0.44, 0.24), vec3(0.78, 0.95, 0.42), side);
  float flicker = 0.75 + 0.25 * sin(uTime * (2.0 + aSeed * 5.0) + aSeed * 90.0);
  vAlpha = mix(0.16, 0.95, depth) * flicker;
  gl_PointSize = (1.4 + aSeed * 2.0 + max(n, 0.0) * 4.0) * uDpr;
}`;
