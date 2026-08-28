import { useRef, useEffect, useMemo, useCallback, useState, Component } from 'react';
import type { ReactNode } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls, Line } from '@react-three/drei';
import * as THREE from 'three';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import { useRoomPresence } from '../hooks/useRoomPresence';
import { useTheme } from '../context/ThemeContext';

// ─── Constants ───────────────────────────────────────────────────────────────
const ROOM_W = 8;
const ROOM_D = 6;
const ROOM_H = 3;
const ESP_POS = new THREE.Vector3(2.8, 0, 2.2);
const TRAIL_MAX = 30;
const LERP_SPEED = 0.04;

// Theme-invariant accent colors
const C_ACCENT = '#22D3EE';
const C_PERSON = '#8B5CF6';

// Theme-dependent colors resolved at runtime (passed as props)
type ThemeColors = { floor: string; wall: string; grid: string; bg: string; overlay: string; overlayBorder: string; textPrimary: string; textSecondary: string; };

function getDarkColors(): ThemeColors {
  return { floor: '#151A20', wall: '#636363', grid: '#303840', bg: '#0d1117', overlay: 'rgba(15,20,26,0.82)', overlayBorder: '#22D3EE33', textPrimary: '#e2e8f0', textSecondary: '#64748b' };
}
function getLightColors(): ThemeColors {
  return { floor: '#dde3ea', wall: '#94a3b844', grid: '#b0bec8', bg: '#e8edf2', overlay: 'rgba(255,255,255,0.88)', overlayBorder: '#22D3EE55', textPrimary: '#1a1f2e', textSecondary: '#5a6478' };
}

// ─── Error Boundary ───────────────────────────────────────────────────────────
class CanvasErrorBoundary extends Component<{ children: ReactNode; bg: string }, { error: boolean }> {
  state = { error: false };
  static getDerivedStateFromError() { return { error: true }; }
  render() {
    if (this.state.error) return (
      <div style={{ width: '100%', height: 480, background: this.props.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#64748b', fontFamily: 'monospace', fontSize: 13 }}>
        3D view unavailable
      </div>
    );
    return this.props.children;
  }
}

// ─── Motion estimation ────────────────────────────────────────────────────────
function estimateTarget(movement: number, prev: THREE.Vector3, seed: number): THREE.Vector3 {
  if (movement < 0.05) return prev.clone();
  const angle = seed * Math.PI * 2;
  const radius = movement * 2.5;
  const x = THREE.MathUtils.clamp(prev.x + Math.cos(angle) * radius, -ROOM_W / 2 + 0.5, ROOM_W / 2 - 0.5);
  const z = THREE.MathUtils.clamp(prev.z + Math.sin(angle) * radius, -ROOM_D / 2 + 0.5, ROOM_D / 2 - 0.5);
  return new THREE.Vector3(x, 0, z);
}

// ─── Room ─────────────────────────────────────────────────────────────────────
function Room({ tc }: { tc: ThemeColors }) {
  const wallMat  = useMemo(() => new THREE.MeshStandardMaterial({ color: tc.wall, roughness: 0.9, metalness: 0.1 }), [tc.wall]);
  const floorMat = useMemo(() => new THREE.MeshStandardMaterial({ color: tc.floor, roughness: 1 }), [tc.floor]);
  const hw = ROOM_W / 2, hd = ROOM_D / 2;

  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow material={floorMat}>
        <planeGeometry args={[ROOM_W, ROOM_D]} />
      </mesh>
      <gridHelper args={[ROOM_W, 16, tc.grid, tc.grid]} position={[0, 0.001, 0]} />
      <mesh position={[0, ROOM_H / 2, -hd]} receiveShadow material={wallMat}>
        <boxGeometry args={[ROOM_W, ROOM_H, 0.08]} />
      </mesh>
      <mesh position={[-hw / 2 - 0.3, ROOM_H / 2, hd]} receiveShadow material={wallMat}>
        <boxGeometry args={[ROOM_W / 2 - 0.6, ROOM_H, 0.08]} />
      </mesh>
      <mesh position={[hw / 2 + 0.3, ROOM_H / 2, hd]} receiveShadow material={wallMat}>
        <boxGeometry args={[ROOM_W / 2 - 0.6, ROOM_H, 0.08]} />
      </mesh>
      <mesh position={[0, ROOM_H - 0.3, hd]} receiveShadow material={wallMat}>
        <boxGeometry args={[1.2, 0.6, 0.08]} />
      </mesh>
      <mesh position={[-hw, ROOM_H / 2, 0]} receiveShadow material={wallMat}>
        <boxGeometry args={[0.08, ROOM_H, ROOM_D]} />
      </mesh>
      <mesh position={[hw, ROOM_H / 2, 0]} receiveShadow material={wallMat}>
        <boxGeometry args={[0.08, ROOM_H, ROOM_D]} />
      </mesh>
      <mesh position={[0, ROOM_H / 2 - 0.3, hd + 0.01]}>
        <boxGeometry args={[1.22, ROOM_H * 0.8, 0.02]} />
        <meshStandardMaterial color={C_ACCENT} emissive={C_ACCENT} emissiveIntensity={0.15} transparent opacity={0.4} />
      </mesh>
      <mesh position={[0, 0.005, -hd + 0.04]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[ROOM_W, 0.08]} />
        <meshStandardMaterial color={C_ACCENT} emissive={C_ACCENT} emissiveIntensity={0.5} />
      </mesh>
    </group>
  );
}

// ─── ESP32 ────────────────────────────────────────────────────────────────────
function ESP32Sensor() {
  const pulseRef = useRef<THREE.Mesh>(null!);
  const ringRef  = useRef<THREE.Mesh>(null!);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    pulseRef.current.scale.setScalar(1 + Math.sin(t * 2) * 0.08);
    ringRef.current.scale.setScalar(1 + Math.sin(t * 1.5) * 0.12);
    (ringRef.current.material as THREE.MeshStandardMaterial).opacity = 0.3 + Math.sin(t * 1.5) * 0.15;
  });

  return (
    <group position={ESP_POS.toArray()}>
      <mesh castShadow>
        <boxGeometry args={[0.28, 0.06, 0.18]} />
        <meshStandardMaterial color="#1a2a1a" roughness={0.6} metalness={0.4} />
      </mesh>
      <mesh position={[0, 0.05, 0]} castShadow>
        <boxGeometry args={[0.14, 0.04, 0.1]} />
        <meshStandardMaterial color="#2a3a2a" roughness={0.5} metalness={0.6} />
      </mesh>
      <mesh position={[0.16, 0.1, 0]}>
        <boxGeometry args={[0.02, 0.18, 0.02]} />
        <meshStandardMaterial color={C_ACCENT} emissive={C_ACCENT} emissiveIntensity={0.6} />
      </mesh>
      <mesh ref={pulseRef} position={[-0.08, 0.06, 0.06]}>
        <sphereGeometry args={[0.025, 8, 8]} />
        <meshStandardMaterial color={C_ACCENT} emissive={C_ACCENT} emissiveIntensity={1.5} />
      </mesh>
      <mesh ref={ringRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
        <ringGeometry args={[0.3, 0.34, 32]} />
        <meshStandardMaterial color={C_ACCENT} emissive={C_ACCENT} emissiveIntensity={0.4} transparent opacity={0.3} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
}

// ─── Sensing Field ────────────────────────────────────────────────────────────
function SensingField() {
  const ring1 = useRef<THREE.Mesh>(null!);
  const ring2 = useRef<THREE.Mesh>(null!);
  const ring3 = useRef<THREE.Mesh>(null!);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    const applyRing = (mesh: THREE.Mesh, c: number) => {
      mesh.scale.setScalar(1 + c * 5);
      (mesh.material as THREE.MeshStandardMaterial).opacity = (1 - c) * 0.18;
    };
    applyRing(ring1.current, (t * 0.5) % 1);
    applyRing(ring2.current, ((t * 0.5) + 0.33) % 1);
    applyRing(ring3.current, ((t * 0.5) + 0.66) % 1);
  });

  const ringMat = useMemo(() => new THREE.MeshStandardMaterial({
    color: C_ACCENT, emissive: C_ACCENT, emissiveIntensity: 0.3,
    transparent: true, opacity: 0.15, side: THREE.DoubleSide,
  }), []);

  return (
    <group position={[ESP_POS.x, 0.01, ESP_POS.z]}>
      {[ring1, ring2, ring3].map((ref, i) => (
        <mesh key={i} ref={ref} rotation={[-Math.PI / 2, 0, 0]} material={ringMat.clone()}>
          <ringGeometry args={[0.0, 0.5, 48]} />
        </mesh>
      ))}
      <mesh position={[0, 0.8, 0]} rotation={[Math.PI, 0, 0]}>
        <coneGeometry args={[3.5, 1.6, 32, 1, true]} />
        <meshStandardMaterial color={C_ACCENT} emissive={C_ACCENT} emissiveIntensity={0.05}
          transparent opacity={0.04} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
}

// ─── Person ───────────────────────────────────────────────────────────────────
type PresenceState = 'PRESENT' | 'EMPTY' | 'MOVING';

function Person({ movement, presence }: { movement: number; presence: PresenceState }) {
  const groupRef  = useRef<THREE.Group>(null!);
  const pulseRef  = useRef<THREE.Mesh>(null!);
  const ripple1   = useRef<THREE.Mesh>(null!);
  const ripple2   = useRef<THREE.Mesh>(null!);
  const posRef    = useRef(new THREE.Vector3(0, 0, -0.5));
  const targetRef = useRef(new THREE.Vector3(0, 0, -0.5));
  const trailRef  = useRef<THREE.Vector3[]>([]);
  const seedRef   = useRef(Math.random());
  const frameRef  = useRef(0);
  const dirRef    = useRef(new THREE.Vector3());

  const [trailPoints, setTrailPoints] = useState<THREE.Vector3[]>([]);

  useFrame(({ clock }) => {
    frameRef.current++;
    const t = clock.getElapsedTime();

    if (presence === 'EMPTY') {
      groupRef.current.visible = false;
      return;
    }
    groupRef.current.visible = true;

    // MOVING: update target every 90 frames; PRESENT (static): stay put
    if (frameRef.current % 90 === 0 && presence === 'MOVING' && movement > 0.05) {
      seedRef.current = Math.random();
      targetRef.current = estimateTarget(movement, posRef.current, seedRef.current);
    }

    const prev = posRef.current.clone();
    posRef.current.lerp(targetRef.current, LERP_SPEED);
    dirRef.current.subVectors(posRef.current, prev);
    groupRef.current.position.set(posRef.current.x, 0, posRef.current.z);

    if (dirRef.current.lengthSq() > 0.000001) {
      const angle = Math.atan2(dirRef.current.x, dirRef.current.z);
      groupRef.current.rotation.y = THREE.MathUtils.lerp(groupRef.current.rotation.y, angle, 0.1);
    }

    const intensity = movement;
    pulseRef.current.scale.setScalar(
      1 + Math.sin(t * (2 + intensity * 4)) * (0.05 + intensity * 0.12)
    );

    const rCycle  = (t * (0.5 + intensity)) % 1;
    const rCycle2 = ((t * (0.5 + intensity)) + 0.5) % 1;
    const applyRipple = (mesh: THREE.Mesh, c: number) => {
      mesh.scale.setScalar(1 + c * (2 + intensity * 3));
      (mesh.material as THREE.MeshStandardMaterial).opacity = (1 - c) * 0.35 * intensity;
    };
    applyRipple(ripple1.current, rCycle);
    applyRipple(ripple2.current, rCycle2);

    if (frameRef.current % 6 === 0) {
      const newPt = new THREE.Vector3(posRef.current.x, 0.05, posRef.current.z);
      const updated = [...trailRef.current, newPt].slice(-TRAIL_MAX);
      trailRef.current = updated;
      setTrailPoints([...updated]);
    }
  });

  const personMat = useMemo(() => new THREE.MeshStandardMaterial({
    color: C_PERSON, emissive: C_PERSON, emissiveIntensity: 0.4, roughness: 0.5,
  }), []);

  const rippleMat = useMemo(() => new THREE.MeshStandardMaterial({
    color: C_PERSON, emissive: C_PERSON, emissiveIntensity: 0.3,
    transparent: true, opacity: 0.3, side: THREE.DoubleSide,
  }), []);

  // drei v10 Line expects THREE.Color[] for vertexColors
  const trailColors = useMemo(() => {
    if (trailPoints.length < 2) return [];
    return trailPoints.map((_, i) => {
      const t = i / (trailPoints.length - 1);
      return new THREE.Color(C_PERSON).multiplyScalar(t * 0.8);
    });
  }, [trailPoints]);

  return (
    <>
      {trailPoints.length >= 2 && trailColors.length === trailPoints.length && (
        <Line
          points={trailPoints}
          vertexColors={trailColors}
          lineWidth={1.5}
          transparent
          opacity={0.6}
        />
      )}

      <group ref={groupRef}>
        <mesh ref={ripple1} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]} material={rippleMat.clone()}>
          <ringGeometry args={[0.0, 0.3, 32]} />
        </mesh>
        <mesh ref={ripple2} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]} material={rippleMat.clone()}>
          <ringGeometry args={[0.0, 0.3, 32]} />
        </mesh>
        <mesh position={[0, 0.55, 0]} castShadow material={personMat}>
          <capsuleGeometry args={[0.14, 0.5, 8, 16]} />
        </mesh>
        <mesh ref={pulseRef} position={[0, 1.18, 0]} castShadow material={personMat}>
          <sphereGeometry args={[0.16, 16, 16]} />
        </mesh>
        <mesh position={[-0.22, 0.62, 0]} rotation={[0, 0, 0.4]} castShadow material={personMat}>
          <capsuleGeometry args={[0.055, 0.32, 4, 8]} />
        </mesh>
        <mesh position={[0.22, 0.62, 0]} rotation={[0, 0, -0.4]} castShadow material={personMat}>
          <capsuleGeometry args={[0.055, 0.32, 4, 8]} />
        </mesh>
        <mesh position={[-0.1, 0.18, 0]} castShadow material={personMat}>
          <capsuleGeometry args={[0.065, 0.28, 4, 8]} />
        </mesh>
        <mesh position={[0.1, 0.18, 0]} castShadow material={personMat}>
          <capsuleGeometry args={[0.065, 0.28, 4, 8]} />
        </mesh>
      </group>
    </>
  );
}

// ─── Camera Rig ───────────────────────────────────────────────────────────────
const ISO_POS    = new THREE.Vector3(10, 9, 10);
const ISO_TARGET = new THREE.Vector3(0, 0, 0);

function CameraRig({ resetSignal }: { resetSignal: number }) {
  const { camera } = useThree();
  const controlsRef = useRef<OrbitControlsImpl>(null!);

  useEffect(() => {
    camera.position.copy(ISO_POS);
    if (controlsRef.current) {
      controlsRef.current.target.copy(ISO_TARGET);
      controlsRef.current.update();
    }
  }, [resetSignal, camera]);

  return (
    <OrbitControls ref={controlsRef} enableDamping dampingFactor={0.06}
      minDistance={4} maxDistance={22} maxPolarAngle={Math.PI / 2.1} target={ISO_TARGET} />
  );
}

// ─── Scene ────────────────────────────────────────────────────────────────────
function Scene({ movement, presence, tc }: { movement: number; presence: PresenceState; tc: ThemeColors }) {
  const isLight = tc.bg !== '#0d1117';
  return (
    <>
      <ambientLight intensity={isLight ? 0.9 : 0.35} />
      <directionalLight position={[6, 10, 6]} intensity={isLight ? 1.4 : 0.9} castShadow
        shadow-mapSize={[1024, 1024]} shadow-camera-far={30} />
      <pointLight position={[ESP_POS.x, 1.5, ESP_POS.z]} color={C_ACCENT} intensity={0.6} distance={5} />
      <Room tc={tc} />
      <SensingField />
      <ESP32Sensor />
      <Person movement={movement} presence={presence} />
    </>
  );
}

// ─── Overlay ──────────────────────────────────────────────────────────────────
function Overlay({ movement, presence, wsStatus, onReset, onFullscreen, tc }: {
  movement: number; presence: PresenceState;
  wsStatus: string; onReset: () => void; onFullscreen: () => void; tc: ThemeColors;
}) {
  const motionLabel = movement > 0.6 ? 'HIGH' : movement > 0.25 ? 'MEDIUM' : 'LOW';
  const motionColor = movement > 0.6 ? '#22D3EE' : movement > 0.25 ? '#8B5CF6' : tc.textSecondary;
  const live = wsStatus === 'connected';

  const btnStyle: React.CSSProperties = {
    background: tc.overlay, border: `1px solid ${tc.overlayBorder}`,
    color: C_ACCENT, borderRadius: 6, padding: '5px 10px',
    fontSize: 11, cursor: 'pointer', fontFamily: 'monospace',
    backdropFilter: 'blur(6px)', letterSpacing: 1,
  };

  return (
    <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', fontFamily: 'monospace', userSelect: 'none' }}>
      <div style={{
        position: 'absolute', top: 12, left: 12,
        background: tc.overlay, border: `1px solid ${tc.overlayBorder}`,
        borderRadius: 8, padding: '10px 14px', minWidth: 170, backdropFilter: 'blur(6px)',
      }}>
        <div style={{ color: C_ACCENT, fontSize: 11, letterSpacing: 2, marginBottom: 8 }}>ROOM MOTION</div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 8 }}>
          <span style={{
            width: 7, height: 7, borderRadius: '50%', display: 'inline-block',
            background: presence === 'EMPTY' ? tc.textSecondary : presence === 'MOVING' ? C_PERSON : C_ACCENT,
          }} />
          <span style={{ color: presence === 'EMPTY' ? tc.textSecondary : tc.textPrimary, fontSize: 11, fontWeight: 700 }}>
            {presence === 'EMPTY' ? 'ROOM EMPTY' : presence === 'MOVING' ? 'MOVING' : 'PRESENT'}
          </span>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '3px 8px', fontSize: 11 }}>
          <span style={{ color: tc.textSecondary }}>Motion</span>
          <span style={{ color: motionColor, fontWeight: 700 }}>{motionLabel}</span>
          <span style={{ color: tc.textSecondary }}>Score</span>
          <span style={{ color: tc.textPrimary }}>{movement.toFixed(3)}</span>
          <span style={{ color: tc.textSecondary }}>State</span>
          <span style={{ color: presence === 'MOVING' ? C_PERSON : presence === 'PRESENT' ? C_ACCENT : tc.textSecondary }}>
            {presence}
          </span>
          <span style={{ color: tc.textSecondary }}>Sensor</span>
          <span style={{ color: tc.textPrimary }}>ESP32</span>
        </div>
        <div style={{ marginTop: 10, paddingTop: 8, borderTop: `1px solid ${tc.overlayBorder}`, display: 'flex', alignItems: 'center', gap: 5 }}>
          <span style={{
            width: 7, height: 7, borderRadius: '50%', display: 'inline-block',
            background: live ? C_ACCENT : '#ef4444',
            boxShadow: live ? `0 0 6px ${C_ACCENT}` : 'none',
            animation: live ? 'rm3d-blink 1.4s ease-in-out infinite' : 'none',
          }} />
          <span style={{ color: live ? C_ACCENT : '#ef4444', fontSize: 11 }}>{live ? 'LIVE' : 'OFFLINE'}</span>
        </div>
      </div>

      <div style={{
        position: 'absolute', bottom: 12, left: 12,
        background: tc.overlay, border: `1px solid ${C_PERSON}33`,
        borderRadius: 6, padding: '4px 10px', fontSize: 10, color: C_PERSON, letterSpacing: 1,
      }}>
        ⚠ ESTIMATED MOTION — CSI inference only
      </div>

      <div style={{ position: 'absolute', top: 12, right: 12, display: 'flex', flexDirection: 'column', gap: 6, pointerEvents: 'all' }}>
        <button onClick={onReset} style={btnStyle} title="Reset camera view">↻ Reset View</button>
        <button onClick={onFullscreen} style={btnStyle} title="Fullscreen">⛶</button>
      </div>
    </div>
  );
}

// ─── Main export ──────────────────────────────────────────────────────────────
export default function RoomMotion3D() {
  const { data, wsStatus } = useRoomPresence();
  const { theme } = useTheme();
  const [resetSignal, setResetSignal] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);

  const tc = theme === 'light' ? getLightColors() : getDarkColors();

  const presence: PresenceState = data?.state ?? 'EMPTY';
  const movement = data
    ? ((data.node2?.motion_score ?? 0) + (data.node3?.motion_score ?? 0)) / 2
    : 0;

  const handleReset = useCallback(() => setResetSignal(s => s + 1), []);
  const handleFullscreen = useCallback(() => {
    const el = containerRef.current;
    if (!el) return;
    if (!document.fullscreenElement) el.requestFullscreen?.();
    else document.exitFullscreen?.();
  }, []);

  return (
    <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
      <div className="card__header" style={{ padding: '10px 16px' }}>
        <span className="card__title">3D Room Motion Tracking</span>
      </div>

      <div ref={containerRef} style={{ position: 'relative', width: '100%', height: 480, background: tc.bg }}>
        <style>{`@keyframes rm3d-blink { 0%,100%{opacity:1} 50%{opacity:0.3} }`}</style>

        <CanvasErrorBoundary bg={tc.bg}>
          <Canvas
            shadows
            camera={{ position: ISO_POS.toArray(), fov: 45, near: 0.1, far: 100 }}
            gl={{ antialias: true, alpha: false }}
            style={{ width: '100%', height: '100%' }}
          >
            <color attach="background" args={[tc.bg]} />
            <CameraRig resetSignal={resetSignal} />
            <Scene movement={movement} presence={presence} tc={tc} />
          </Canvas>
        </CanvasErrorBoundary>

        <Overlay
          movement={movement}
          presence={presence}
          wsStatus={wsStatus}
          onReset={handleReset}
          onFullscreen={handleFullscreen}
          tc={tc}
        />
      </div>
    </div>
  );
}
