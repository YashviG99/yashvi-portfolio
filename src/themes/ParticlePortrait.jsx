import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import sampleImage from "./sampleImage";
import { vertexShader, fragmentShader } from "./shaders/particles";

function Points({ data, still, size }) {
  const points = useRef(null);
  const material = useRef(null);
  const uniforms = useMemo(() => ({
    uTime: { value: 0 }, uSize: { value: size }, uIntro: { value: still ? 1 : 0 },
    uMotion: { value: still ? 0 : 1 }, uMouse: { value: new THREE.Vector2(9, 9) },
  }), [still, size]);

  useFrame(({ clock, pointer, viewport }) => {
    if (still || !material.current) return;
    const u = material.current.uniforms;
    u.uTime.value = clock.elapsedTime;
    u.uIntro.value = Math.min(1, u.uIntro.value + 0.015);
    const active = pointer.x !== 0 || pointer.y !== 0;
    u.uMouse.value.set(active ? (pointer.x * viewport.width) / 2 : 9, active ? (pointer.y * viewport.height) / 2 : 9);
    points.current.rotation.y = Math.sin(clock.elapsedTime * 0.35) * 0.16 + pointer.x * 0.25;
    points.current.rotation.x = -pointer.y * 0.06;
  });

  return (
    <points ref={points} frustumCulled={false}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[data.position, 3]} />
        <bufferAttribute attach="attributes-color" args={[data.color, 3]} />
        <bufferAttribute attach="attributes-seed" args={[data.seed, 1]} />
      </bufferGeometry>
      <shaderMaterial ref={material} uniforms={uniforms} vertexShader={vertexShader} fragmentShader={fragmentShader}
        transparent depthWrite={false} blending={THREE.AdditiveBlending} />
    </points>
  );
}

export default function ParticlePortrait({ src, onFail }) {
  const box = useRef(null);
  const [data, setData] = useState(null);
  const [visible, setVisible] = useState(true);
  const [still] = useState(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const [small] = useState(() => window.matchMedia("(max-width: 860px)").matches);

  useEffect(() => {
    let live = true;
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      if (!live) return;
      try {
        const test = document.createElement("canvas");
        if (!test.getContext("webgl2")) throw new Error("WebGL unavailable");
        setData(sampleImage(img, small ? 9000 : 22000));
      } catch { onFail(); }
    };
    img.onerror = () => live && onFail();
    img.src = src;
    return () => { live = false; };
  }, [src, small, onFail]);

  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting));
    io.observe(box.current);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={box} aria-hidden="true">
      {data && (
        <Canvas key={data.seed.length + src} dpr={[1, 1.75]} camera={{ position: [0, 0, 3.73], fov: 30 }}
          frameloop={still ? "demand" : visible ? "always" : "never"} gl={{ alpha: true, antialias: false }}>
          <Points data={data} still={still} size={small ? 3.6 : 4.4} />
        </Canvas>
      )}
    </div>
  );
}
