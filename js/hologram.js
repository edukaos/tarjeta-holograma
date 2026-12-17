// Material holograma: líneas de escaneo, borde brillante, parpadeo y glitch.
// Funciona con mallas con esqueleto (skinning) gracias a los includes de three.
import * as THREE from 'three';

export const holoUniforms = {
  uTime: { value: 0 },
  uGlitch: { value: 0 },
  uColor: { value: new THREE.Color(0x39c6ff) },
};

export function crearMaterialHolograma(mapa) {
  return new THREE.ShaderMaterial({
    uniforms: {
      ...holoUniforms,
      map: { value: mapa || null },
      uHasMap: { value: mapa ? 1 : 0 },
    },
    transparent: true,
    depthWrite: true,
    side: THREE.FrontSide,
    vertexShader: /* glsl */`
      #include <common>
      #include <skinning_pars_vertex>
      uniform float uTime;
      uniform float uGlitch;
      varying vec2 vUv;
      varying vec3 vN;
      varying vec3 vWorld;
      varying vec3 vView;
      float hash11(float p){ p = fract(p * .1031); p *= p + 33.33; p *= p + p; return fract(p); }
      void main() {
        vUv = uv;
        #include <beginnormal_vertex>
        #include <skinbase_vertex>
        #include <skinnormal_vertex>
        #include <begin_vertex>
        #include <skinning_vertex>
        vec4 wp = modelMatrix * vec4(transformed, 1.0);
        // Glitch: corre franjas horizontales hacia un costado
        float franja = floor(wp.y * 14.0 + floor(uTime * 24.0) * 3.0);
        float elegida = step(0.78, hash11(franja));
        wp.x += uGlitch * elegida * (hash11(franja + 7.0) - 0.5) * 0.22;
        vWorld = wp.xyz;
        vN = normalize(mat3(modelMatrix) * objectNormal);
        vView = cameraPosition - wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: /* glsl */`
      uniform sampler2D map;
      uniform float uHasMap;
      uniform float uTime;
      uniform float uGlitch;
      uniform vec3 uColor;
      varying vec2 vUv;
      varying vec3 vN;
      varying vec3 vWorld;
      varying vec3 vView;
      void main() {
        vec3 tex = uHasMap > 0.5 ? texture2D(map, vUv).rgb : vec3(0.6);
        float lum = dot(tex, vec3(0.299, 0.587, 0.114));
        float fres = pow(1.0 - abs(dot(normalize(vN), normalize(vView))), 2.2);
        float lineas = 0.6 + 0.4 * sin(vWorld.y * 320.0 - uTime * 5.0);
        // Barrido de escaneo que sube
        float barrido = smoothstep(0.08, 0.0, abs(fract(vWorld.y * 0.35 - uTime * 0.22) - 0.5));
        float parpadeo = 0.93 + 0.07 * sin(uTime * 53.0) * sin(uTime * 7.3);
        vec3 N = normalize(vN);
        float luz = max(dot(N, normalize(vec3(0.35, 0.6, 0.75))), 0.0);
        float detalle = pow(lum, 1.4);
        float brillo = (detalle * 0.55 + luz * 0.55 + fres * 1.0) * lineas * parpadeo + barrido * 0.5;
        vec3 col = uColor * brillo;
        // En el glitch: separación de colores
        col.r += uGlitch * 0.35 * lineas;
        col.b += uGlitch * 0.2;
        float alpha = clamp(0.25 + lum * 0.55 + fres * 0.9 + barrido * 0.4, 0.0, 1.0) * (0.92 - uGlitch * 0.25);
        gl_FragColor = vec4(col, alpha);
      }
    `,
  });
}

// Base del proyector: disco brillante + cono de luz + partículas que suben.
export function crearBase() {
  const grupo = new THREE.Group();

  const disco = new THREE.Mesh(
    new THREE.CylinderGeometry(0.46, 0.5, 0.04, 64),
    new THREE.MeshBasicMaterial({ color: 0x3fb8e6 })
  );
  disco.position.y = -0.02;
  grupo.add(disco);

  const anillo = new THREE.Mesh(
    new THREE.RingGeometry(0.52, 0.56, 64),
    new THREE.MeshBasicMaterial({ color: 0x39c6ff, transparent: true, opacity: 0.6, side: THREE.DoubleSide })
  );
  anillo.rotation.x = -Math.PI / 2;
  anillo.position.y = 0.001;
  grupo.add(anillo);

  const cono = new THREE.Mesh(
    new THREE.CylinderGeometry(0.55, 0.48, 2.0, 48, 1, true),
    new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
      uniforms: holoUniforms,
      vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
      fragmentShader: `uniform float uTime; varying vec2 vUv;
        void main(){ float a = pow(1.0 - vUv.y, 3.0) * 0.09 * (0.85 + 0.15 * sin(uTime * 3.0 + vUv.x * 40.0));
        gl_FragColor = vec4(0.22, 0.78, 1.0, a); }`,
    })
  );
  cono.position.y = 1.0;
  grupo.add(cono);

  const n = 160;
  const pos = new Float32Array(n * 3);
  const vel = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const r = Math.sqrt(Math.random()) * 0.5, a = Math.random() * Math.PI * 2;
    pos[i * 3] = Math.cos(a) * r; pos[i * 3 + 1] = Math.random() * 2; pos[i * 3 + 2] = Math.sin(a) * r;
    vel[i] = 0.08 + Math.random() * 0.2;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const puntos = new THREE.Points(geo, new THREE.PointsMaterial({
    color: 0x9fe8ff, size: 0.012, transparent: true, opacity: 0.7, depthWrite: false, blending: THREE.AdditiveBlending,
  }));
  grupo.add(puntos);

  grupo.userData.actualizar = (dt) => {
    for (let i = 0; i < n; i++) {
      pos[i * 3 + 1] += vel[i] * dt;
      if (pos[i * 3 + 1] > 2) pos[i * 3 + 1] = 0;
    }
    geo.attributes.position.needsUpdate = true;
    anillo.rotation.z += dt * 0.3;
  };
  return grupo;
}
