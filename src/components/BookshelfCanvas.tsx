import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree, type ThreeEvent } from '@react-three/fiber';
import * as THREE from 'three';
import { useCursor } from '@react-three/drei';
import { featuredBooks, categoryById, type FeaturedBook } from '../data/books';
import { makeCoverTexture, makePatternTexture, makeSpineTexture } from '../lib/coverTexture';

// W/H = 0.675, the shape of the real cover images (270×400), so covers are not stretched
const W = 0.675, H = 1.0, D = 0.16;

/** Real cover scan, if one is added to books.ts (falls back to the drawn cover until it loads). */
// Only same-site images: WebGL cannot use cross-site images that do not send CORS headers (Noor does not), so covers are local copies.
function loadScan(src: string) {
  const t = new THREE.TextureLoader().load(src);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
const ROWS = [0.68, -0.72];

function layout(i: number): [number, number, number] {
  // RTL: first book on the right. Top row 5, bottom row 4.
  if (i < 5) return [(2 - i) * 1.05, ROWS[0], 0];
  return [(1.5 - (i - 5)) * 1.05, ROWS[1], 0];
}

interface BookProps {
  book: FeaturedBook;
  index: number;
  hovered: boolean;
  selected: boolean;
  anySelected: boolean;
  onHover: (id: string | null) => void;
  onSelect: (id: string) => void;
  onOpened: (id: string) => void;
}

function Book({ book, index, hovered, selected, anySelected, onHover, onSelect, onOpened }: BookProps) {
  const group = useRef<THREE.Group>(null);
  const cover = useRef<THREE.Group>(null);
  const opened = useRef(false);
  const [x, y] = layout(index);
  const coverTex = useMemo(() => makeCoverTexture(book.title, book.color, categoryById(book.category).label), [book]);
  const spineTex = useMemo(() => makeSpineTexture(book.title, book.color), [book]);
  useEffect(() => () => { coverTex.dispose(); spineTex.dispose(); }, [coverTex, spineTex]);

  const coverMats = useMemo(() => {
    const side = new THREE.MeshStandardMaterial({ color: book.color, roughness: 0.7 });
    return [side, side, side, side,
      new THREE.MeshStandardMaterial({ map: book.coverImage && !/^https?:/.test(book.coverImage) ? loadScan(book.coverImage) : coverTex, roughness: 0.55, metalness: 0.05 }),
      new THREE.MeshStandardMaterial({ color: '#EDE3CC', roughness: 0.9 })];
  }, [coverTex, book.color]);
  const spineMats = useMemo(() => {
    const side = new THREE.MeshStandardMaterial({ color: book.color, roughness: 0.7 });
    return [new THREE.MeshStandardMaterial({ map: spineTex, roughness: 0.6 }), side, side, side, side, side];
  }, [spineTex, book.color]);

  useFrame((state, dt) => {
    const g = group.current, c = cover.current;
    if (!g || !c) return;
    const k = 1 - Math.pow(0.001, dt);
    const tz = selected ? 0.9 : hovered && !anySelected ? 0.38 : 0;
    const ty = selected ? y + 0.05 : y + (hovered && !anySelected ? 0.06 : 0);
    const rx = hovered && !anySelected ? -0.12 : 0;
    const ry = hovered && !anySelected ? Math.sin(state.clock.elapsedTime * 2) * 0.03 - 0.12 : 0;
    g.position.z += (tz - g.position.z) * k;
    g.position.y += (ty - g.position.y) * k;
    g.rotation.x += (rx - g.rotation.x) * k;
    g.rotation.y += (ry - g.rotation.y) * k;
    const angle = selected && g.position.z > 0.6 ? 1.95 : 0;
    c.rotation.y += (angle - c.rotation.y) * k * 0.8;
    if (selected && !opened.current && c.rotation.y > 1.5) { opened.current = true; onOpened(book.id); }
    if (!selected) opened.current = false;
  });

  useCursor(hovered && !anySelected);
  const over = (e: ThreeEvent<PointerEvent>) => { e.stopPropagation(); onHover(book.id); };
  const out = () => onHover(null);

  return (
    <group ref={group} position={[x, y, 0]}
      onPointerOver={over} onPointerOut={out}
      onClick={(e) => { e.stopPropagation(); onSelect(book.id); }}>
      {/* pages */}
      <mesh position={[0, 0, 0]}>
        <boxGeometry args={[W - 0.03, H - 0.04, D - 0.03]} />
        <meshStandardMaterial color="#F2EAD3" roughness={0.95} />
      </mesh>
      {/* back cover */}
      <mesh position={[0, 0, -D / 2 + 0.008]}>
        <boxGeometry args={[W, H, 0.016]} />
        <meshStandardMaterial color={book.color} roughness={0.7} />
      </mesh>
      {/* spine (right side for Arabic binding) */}
      <mesh position={[W / 2, 0, 0]} material={spineMats}>
        <boxGeometry args={[0.02, H, D]} />
      </mesh>
      {/* front cover hinged on the right edge */}
      <group ref={cover} position={[W / 2, 0, D / 2 - 0.008]}>
        <mesh position={[-W / 2, 0, 0]} material={coverMats}>
          <boxGeometry args={[W, H, 0.016]} />
        </mesh>
      </group>
    </group>
  );
}

function Shelf() {
  const wood = '#3B2A1C';
  const pattern = useMemo(() => makePatternTexture(), []);
  useEffect(() => () => pattern.dispose(), [pattern]);
  return (
    <group>
      <mesh position={[0, 0, -0.45]}>
        <boxGeometry args={[6.4, 3.4, 0.06]} />
        <meshStandardMaterial map={pattern} roughness={0.85} />
      </mesh>
      {ROWS.map((ry) => (
        <mesh key={ry} position={[0, ry - H / 2 - 0.04, -0.05]}>
          <boxGeometry args={[6.2, 0.08, 0.8]} />
          <meshStandardMaterial color={wood} roughness={0.6} />
        </mesh>
      ))}
      {[-3.15, 3.15].map((sx) => (
        <mesh key={sx} position={[sx, 0, -0.05]}>
          <boxGeometry args={[0.1, 3.4, 0.8]} />
          <meshStandardMaterial color={wood} roughness={0.6} />
        </mesh>
      ))}
    </group>
  );
}

function Rig({ selectedId }: { selectedId: string | null }) {
  const { camera, size, pointer } = useThree();
  const look = useRef(new THREE.Vector3(0, 0, 0));
  useFrame((_, dt) => {
    const k = 1 - Math.pow(0.002, dt);
    const aspect = size.width / size.height;
    const baseZ = Math.max(6, 7.6 / aspect);
    let target = new THREE.Vector3(pointer.x * 0.35, 0.05 + pointer.y * 0.18, baseZ);
    let lookT = new THREE.Vector3(0, 0, 0);
    const idx = featuredBooks.findIndex((b) => b.id === selectedId);
    if (idx >= 0) {
      const [x, y] = layout(idx);
      target = new THREE.Vector3(x - 0.25, y + 0.05, 2.9 + Math.max(0, 1.2 / aspect - 0.6));
      lookT = new THREE.Vector3(x - 0.2, y, 0.9);
    }
    camera.position.lerp(target, k);
    look.current.lerp(lookT, k);
    camera.lookAt(look.current);
  });
  return null;
}

interface Props {
  /** false = stop drawing (shelf is off screen) */
  active: boolean;
  hoveredId: string | null;
  selectedId: string | null;
  onHover: (id: string | null) => void;
  onSelect: (id: string) => void;
  onOpened: (id: string) => void;
}

export default function BookshelfCanvas({ active, hoveredId, selectedId, onHover, onSelect, onOpened }: Props) {
  const [fontsReady, setFontsReady] = useState(false);
  const [coarse] = useState(() => window.matchMedia('(pointer: coarse)').matches);
  useEffect(() => {
    let alive = true;
    Promise.all([document.fonts.load('700 48px "Aref Ruqaa"'), document.fonts.load('400 28px "Aref Ruqaa"'), document.fonts.load('500 22px "Reem Kufi"')])
      .catch(() => null)
      .finally(() => alive && setFontsReady(true));
    return () => { alive = false; document.body.style.cursor = ''; };
  }, []);

  return (
    <Canvas frameloop={active ? 'always' : 'never'} dpr={coarse ? [1, 1.5] : [1, 1.75]} camera={{ position: [0, 0, 6], fov: 40 }} gl={{ antialias: true }}
      onPointerMissed={() => onHover(null)} aria-label="رف الكتب ثلاثي الأبعاد">
      <color attach="background" args={['#101b16']} />
      <hemisphereLight args={['#fff6e0', '#1a2a20', 0.6]} />
      <ambientLight intensity={0.35} />
      <spotLight position={[2, 4, 5]} angle={0.6} penumbra={0.8} intensity={60} color="#ffe9c0" />
      <directionalLight position={[-3, 2, 4]} intensity={0.8} color="#c9d8ff" />
      <pointLight position={[0, -1, 2]} intensity={4} color="#C9A24A" distance={6} />
      <Shelf />
      {fontsReady && featuredBooks.map((b, i) => (
        <Book key={b.id} book={b} index={i}
          hovered={hoveredId === b.id} selected={selectedId === b.id} anySelected={!!selectedId}
          onHover={onHover} onSelect={onSelect} onOpened={onOpened} />
      ))}
      <Rig selectedId={selectedId} />
    </Canvas>
  );
}
