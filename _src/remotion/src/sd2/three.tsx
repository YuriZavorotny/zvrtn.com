import React, { useMemo } from "react";
import { ThreeCanvas } from "@remotion/three";
import * as THREE from "three";
import { useCurrentFrame, useVideoConfig } from "remotion";

/** Real 3D crypto coins (three.js), driven only by the current frame so loops stay seamless */
const faceTex = (sym: string, bg: string) => {
  const c = document.createElement("canvas");
  c.width = c.height = 512;
  const g = c.getContext("2d")!;
  const grd = g.createRadialGradient(180, 170, 40, 256, 256, 300);
  grd.addColorStop(0, "#ffffff55");
  grd.addColorStop(0.35, bg);
  grd.addColorStop(1, bg);
  g.fillStyle = bg;
  g.fillRect(0, 0, 512, 512);
  g.fillStyle = grd;
  g.beginPath();
  g.arc(256, 256, 256, 0, Math.PI * 2);
  g.fill();
  g.strokeStyle = "rgba(255,255,255,.35)";
  g.lineWidth = 14;
  g.beginPath();
  g.arc(256, 256, 214, 0, Math.PI * 2);
  g.stroke();
  g.fillStyle = "#fff";
  g.font = "800 270px Manrope, sans-serif";
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.fillText(sym, 256, 270);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  t.center.set(0.5, 0.5);
  t.rotation = Math.PI / 2;
  return t;
};

export type CoinSpec = { sym: string; color: string; edge: string; x: number; y: number; z: number; r: number; spin: number; tilt: number; bob: number; ph: number };

const Coin3: React.FC<{ c: CoinSpec; t: number; period: number }> = ({ c, t, period }) => {
  const tex = useMemo(() => faceTex(c.sym, c.color), [c.sym, c.color]);
  const a = (t / period) * Math.PI * 2;
  const mats = useMemo(
    () => [
      new THREE.MeshStandardMaterial({ color: c.edge, metalness: 0.55, roughness: 0.3 }),
      new THREE.MeshStandardMaterial({ map: tex, metalness: 0.25, roughness: 0.35 }),
      new THREE.MeshStandardMaterial({ map: tex, metalness: 0.25, roughness: 0.35 }),
    ],
    [tex, c.edge],
  );
  return (
    <group position={[c.x, c.y + Math.sin(a + c.ph) * c.bob, c.z]} rotation={[c.tilt, c.spin * Math.sin(a + c.ph), c.tilt * 0.4]}>
      <mesh rotation={[Math.PI / 2, 0, 0]} material={mats}>
        <cylinderGeometry args={[c.r, c.r, c.r * 0.16, 72]} />
      </mesh>
    </group>
  );
};

export const Coins3D: React.FC<{ coins: CoinSpec[]; period: number }> = ({ coins, period }) => {
  const f = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const t = f / fps;
  return (
    <ThreeCanvas width={width} height={height} camera={{ position: [0, 0, 10], fov: 40 }} style={{ position: "absolute", inset: 0 }}>
      <ambientLight intensity={1.1} />
      <directionalLight position={[4, 6, 8]} intensity={2.2} />
      <directionalLight position={[-6, -2, 4]} intensity={0.7} color="#c9bcff" />
      {coins.map((c, i) => (
        <Coin3 key={i} c={c} t={t} period={period} />
      ))}
    </ThreeCanvas>
  );
};
