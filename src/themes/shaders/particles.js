export const vertexShader = /* glsl */ `
  attribute vec3 color;
  attribute float seed;
  uniform float uTime, uSize, uIntro, uMotion;
  uniform vec2 uMouse;
  varying vec3 vColor;
  varying float vAlpha;
  void main() {
    vec3 p = position;
    float t = uTime;
    // organic drift
    p.x += sin(t * 1.1 + seed * 40.0 + p.y * 6.0) * 0.006 * uMotion;
    p.y += cos(t * 0.9 + seed * 25.0) * 0.006 * uMotion;
    p.z += sin(t * 1.4 + seed * 60.0) * 0.03 * uMotion;
    // a few particles continuously peel away to one side
    float loose = step(0.92, seed) * uMotion;
    float life = fract(t * 0.12 + seed * 13.0);
    p.x += loose * life * (0.25 + 0.35 * fract(seed * 91.0));
    p.y += loose * life * 0.18 * sin(seed * 70.0);
    // assemble on load
    vec3 scatter = vec3(sin(seed * 91.0), cos(seed * 47.0), sin(seed * 23.0)) * 1.6;
    p = mix(p + scatter, p, uIntro);
    // cursor pushes particles outwards
    vec2 d = p.xy - uMouse;
    float force = smoothstep(0.22, 0.0, length(d));
    p.xy += normalize(d + 0.0001) * force * 0.12;
    p.z += force * 0.15;
    vColor = color;
    vAlpha = 1.0 - loose * life;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_PointSize = uSize * (0.7 + seed * 0.8) * (2.4 / -mv.z);
    gl_Position = projectionMatrix * mv;
  }
`;
export const fragmentShader = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;
  void main() {
    float r = length(gl_PointCoord - 0.5);
    if (r > 0.5) discard;
    gl_FragColor = vec4(vColor, smoothstep(0.5, 0.05, r) * vAlpha);
  }
`;
