"use client";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { Cloud, samplePortrait } from "./sample";
import { Pointer, bindPointer } from "./pointer";
import { statueRect } from "./layout";
import type { Tier } from "./device";
import * as S from "./shaders";

type Props = { tier: Tier; showPhoto: boolean; start: boolean; host: HTMLElement; onReady: () => void; onFail: () => void };
const FOV = 30;

function Scene({ cloud, tier, showPhoto, start, pointer, onReady }:
  { cloud: Cloud; tier: Tier; showPhoto: boolean; start: boolean; pointer: Pointer; onReady: () => void }) {
  const { gl, size, camera } = useThree();
  const dpr = gl.getPixelRatio();
  const globe = useRef<THREE.Points>(null);
  const group = useRef<THREE.Group>(null);
  const assemble = useRef(0);
  const acc = useRef(0);
  const ready = useRef(false);
  const [textures, setTextures] = useState<THREE.Texture[] | null>(null);

  useEffect(() => {
    const loader = new THREE.TextureLoader();
    let alive = true;
    let loaded: THREE.Texture[] = [];
    Promise.all([loader.loadAsync("/portrait/cutout.webp"), loader.loadAsync("/portrait/photo.webp")]).then((t) => {
      loaded = t;
      if (alive) setTextures(t); else t.forEach((x) => x.dispose());
    });
    return () => { alive = false; loaded.forEach((x) => x.dispose()); };
  }, []);

  const sim = useMemo(() => {
    const homeTex = new THREE.DataTexture(cloud.home, cloud.size, cloud.size, THREE.RGBAFormat, THREE.FloatType);
    homeTex.needsUpdate = true;
    const make = () => new THREE.WebGLRenderTarget(cloud.size, cloud.size, {
      type: THREE.HalfFloatType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, depthBuffer: false, stencilBuffer: false,
    });
    const targets = [make(), make()];
    const material = new THREE.ShaderMaterial({
      vertexShader: S.simVertex, fragmentShader: S.simFragment, depthTest: false, depthWrite: false,
      uniforms: {
        uState: { value: null }, uHome: { value: homeTex }, uSize: { value: new THREE.Vector2() },
        uMouse: { value: new THREE.Vector2() }, uMouseVel: { value: new THREE.Vector2() },
        uRadius: { value: 80 }, uActive: { value: 0 },
      },
    });
    const scene = new THREE.Scene();
    const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), material);
    quad.frustumCulled = false;
    scene.add(quad);
    return { homeTex, targets, material, scene, quad, cam: new THREE.Camera() };
  }, [cloud]);

  const statue = useMemo(() => {
    const n = cloud.size * cloud.size;
    const ref = new Float32Array(n * 2);
    for (let i = 0; i < n; i++) {
      ref[i * 2] = ((i % cloud.size) + 0.5) / cloud.size;
      ref[i * 2 + 1] = (Math.floor(i / cloud.size) + 0.5) / cloud.size;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(n * 3), 3));
    geo.setAttribute("aRef", new THREE.BufferAttribute(ref, 2));
    geo.setAttribute("aColor", new THREE.BufferAttribute(cloud.color, 3));
    geo.setAttribute("aMeta", new THREE.BufferAttribute(cloud.meta, 3));
    const mat = new THREE.ShaderMaterial({
      vertexShader: S.statueVertex, fragmentShader: S.statueFragment, transparent: true, depthTest: false, depthWrite: false,
      uniforms: {
        uState: { value: null }, uHome: { value: sim.homeTex }, uSize: { value: new THREE.Vector2() },
        uTime: { value: 0 }, uAssemble: { value: 0 }, uPoint: { value: 2 }, uDpr: { value: dpr }, uPhoto: { value: 0 },
      },
    });
    return { geo, mat };
  }, [cloud, sim, dpr]);

  const planes = useMemo(() => {
    if (!textures) return null;
    const mk = (fragmentShader: string, uniforms: Record<string, THREE.IUniform>) =>
      new THREE.ShaderMaterial({ vertexShader: S.planeVertex, fragmentShader, uniforms, transparent: true, depthTest: false, depthWrite: false });
    return {
      occluder: mk(S.occluderFragment, { uMap: { value: textures[0] }, uOpacity: { value: 0 } }),
      photo: mk(S.photoFragment, { uMap: { value: textures[1] }, uMix: { value: 0 }, uTime: { value: 0 } }),
    };
  }, [textures]);

  const globeData = useMemo(() => {
    const n = tier.globe;
    const pos = new Float32Array(n * 3), seed = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      const y = 1 - (2 * (i + 0.5)) / n, r = Math.sqrt(1 - y * y), a = i * 2.399963;
      pos.set([Math.cos(a) * r, y, Math.sin(a) * r], i * 3);
      seed[i] = Math.abs(Math.sin(i * 91.7)) % 1;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    geo.setAttribute("aSeed", new THREE.BufferAttribute(seed, 1));
    const mat = new THREE.ShaderMaterial({
      vertexShader: S.globeVertex, fragmentShader: S.statueFragment, transparent: true,
      blending: THREE.AdditiveBlending, depthTest: false, depthWrite: false,
      uniforms: { uTime: { value: 0 }, uRadius: { value: 300 }, uDpr: { value: dpr } },
    });
    return { geo, mat };
  }, [tier.globe, dpr]);

  useEffect(() => () => {
    sim.targets.forEach((t) => t.dispose()); sim.homeTex.dispose(); sim.material.dispose(); sim.quad.geometry.dispose();
    statue.geo.dispose(); statue.mat.dispose();
  }, [sim, statue]);
  useEffect(() => () => { globeData.geo.dispose(); globeData.mat.dispose(); }, [globeData]);
  useEffect(() => () => { planes?.occluder.dispose(); planes?.photo.dispose(); }, [planes]);

  const rect = statueRect(size.width, size.height);
  const cx = rect.left + rect.width / 2 - size.width / 2;
  const cy = size.height / 2 - (rect.top + rect.height / 2);

  // Perspective camera positioned so that 1 world unit = 1 CSS pixel on the statue plane.
  const camZ = size.height / 2 / Math.tan((FOV * Math.PI) / 360);
  useEffect(() => {
    const cam = camera as THREE.PerspectiveCamera;
    cam.fov = FOV; cam.aspect = size.width / size.height; cam.near = 10; cam.far = camZ * 4;
    cam.position.set(0, 0, camZ); cam.updateProjectionMatrix();
  }, [camera, size, camZ]);

  useFrame((state, delta) => {
    if (!planes) return;
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    if (!ready.current) { ready.current = true; onReady(); }
    if (start) assemble.current = Math.min(1, assemble.current + dt / 2.6);

    const u = sim.material.uniforms;
    u.uSize.value.set(rect.width, rect.height);
    u.uMouse.value.set(pointer.x - size.width / 2 - cx, size.height / 2 - pointer.y - cy);
    u.uRadius.value = Math.max(46, rect.width * 0.13);
    u.uActive.value = showPhoto ? 0 : pointer.active;
    // Fixed 60 Hz physics step, independent of display refresh rate.
    acc.current += dt;
    const prev = gl.getRenderTarget();
    while (acc.current >= 1 / 60) {
      acc.current -= 1 / 60;
      u.uMouseVel.value.set(pointer.vx, -pointer.vy);
      pointer.vx *= 0.85; pointer.vy *= 0.85;
      u.uState.value = sim.targets[0].texture;
      gl.setRenderTarget(sim.targets[1]);
      gl.render(sim.scene, sim.cam);
      sim.targets.reverse();
    }
    gl.setRenderTarget(prev);

    const m = statue.mat.uniforms;
    m.uState.value = sim.targets[0].texture;
    m.uSize.value.set(rect.width, rect.height);
    m.uTime.value = t;
    m.uAssemble.value = assemble.current;
    m.uPoint.value = Math.max(1.5, Math.sqrt((rect.width * rect.height * 0.55) / (cloud.size * cloud.size)) * 1.12);
    const target = showPhoto ? 1 : 0;
    m.uPhoto.value += (target - m.uPhoto.value) * Math.min(1, dt * 4.5);
    planes.photo.uniforms.uMix.value = m.uPhoto.value;
    planes.photo.uniforms.uTime.value = t;
    planes.occluder.uniforms.uOpacity.value = Math.min(1, assemble.current * 1.3);

    if (group.current) {
      const k = Math.min(1, dt * 3);
      const still = showPhoto ? 0 : 1;
      group.current.rotation.y += (pointer.nx * 0.09 * still - group.current.rotation.y) * k;
      group.current.rotation.x += (pointer.ny * 0.035 * still - group.current.rotation.x) * k;
    }
    if (globe.current) {
      const g = globe.current;
      g.userData.spin = (g.userData.spin ?? 0) + dt * 0.09;
      g.rotation.y += (g.userData.spin + pointer.nx * 0.5 - g.rotation.y) * Math.min(1, dt * 2.5);
      g.rotation.x += (0.25 + pointer.ny * 0.28 - g.rotation.x) * Math.min(1, dt * 2.5);
      globeData.mat.uniforms.uTime.value = t;
      globeData.mat.uniforms.uRadius.value = Math.min(rect.height * 0.55, size.width * 0.48);
    }
  });

  return (
    <>
      <points ref={globe} geometry={globeData.geo} material={globeData.mat} position={[0, cy + rect.height * 0.1, -160]} renderOrder={0} frustumCulled={false} />
      {planes && (
        <group ref={group} position={[cx, cy, 0]}>
          <mesh material={planes.occluder} renderOrder={1}><planeGeometry args={[rect.width, rect.height]} /></mesh>
          <points geometry={statue.geo} material={statue.mat} renderOrder={2} frustumCulled={false} />
          <mesh material={planes.photo} renderOrder={3}><planeGeometry args={[rect.width, rect.height]} /></mesh>
        </group>
      )}
    </>
  );
}

export default function ParticleHero({ tier, showPhoto, start, host, onReady, onFail }: Props) {
  const [cloud, setCloud] = useState<Cloud | null>(null);
  const [visible, setVisible] = useState(true);
  const pointer = useRef<Pointer>({ x: -9999, y: -9999, vx: 0, vy: 0, nx: 0, ny: 0, active: 0 });

  useEffect(() => {
    let alive = true;
    samplePortrait("/portrait/cutout.webp", tier.count).then((c) => alive && setCloud(c)).catch(onFail);
    return () => { alive = false; };
  }, [tier.count, onFail]);

  useEffect(() => {
    const bound = bindPointer(host);
    pointer.current = bound.state;
    let inView = true;
    const update = () => setVisible(inView && !document.hidden);
    const io = new IntersectionObserver(([e]) => { inView = e.isIntersecting; update(); });
    io.observe(host);
    document.addEventListener("visibilitychange", update);
    return () => { bound.dispose(); io.disconnect(); document.removeEventListener("visibilitychange", update); };
  }, [host, cloud]);

  if (!cloud) return null;
  return (
    <Canvas
      flat linear
      dpr={tier.dpr}
      frameloop={visible ? "always" : "never"}
      gl={{ antialias: false, alpha: true, powerPreference: "high-performance" }}
      style={{ position: "absolute", inset: 0, touchAction: "pan-y" }}
      aria-hidden="true"
      onCreated={({ gl }) => gl.domElement.addEventListener("webglcontextlost", onFail, { once: true })}
    >
      <Scene cloud={cloud} tier={tier} showPhoto={showPhoto} start={start} pointer={pointer.current} onReady={onReady} />
    </Canvas>
  );
}
