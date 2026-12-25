import { Component, Suspense, useEffect, useMemo, useRef } from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import {
  OrbitControls,
  useGLTF,
  Grid,
  Environment,
  ContactShadows,
  Html,
} from '@react-three/drei';
import * as THREE from 'three';
import { FiBox, FiAlertTriangle } from 'react-icons/fi';

class ViewerErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      message: error?.message || 'Failed to load 3D model.',
    };
  }

  componentDidUpdate(prevProps) {
    if (prevProps.resetKey !== this.props.resetKey && this.state.hasError) {
      this.setState({ hasError: false, message: '' });
    }
  }

  render() {
    if (this.state.hasError) {
      return (
        <Html center>
          <div className="bg-slate-900/95 border border-rose-500/40 rounded-2xl p-5 text-center max-w-xs shadow-2xl">
            <FiAlertTriangle className="w-8 h-8 text-rose-400 mx-auto mb-2" />
            <p className="text-sm font-semibold text-white">Model Load Error</p>
            <p className="text-xs text-slate-400 mt-1">{this.state.message}</p>
          </div>
        </Html>
      );
    }
    return this.props.children;
  }
}

const LoadingIndicator = () => (
  <Html center>
    <div className="flex flex-col items-center gap-3 bg-slate-900/85 backdrop-blur-md px-5 py-4 rounded-2xl border border-slate-700/60 shadow-xl">
      <div className="w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
      <span className="text-xs font-medium text-slate-200 whitespace-nowrap">
        Loading 3D Model...
      </span>
    </div>
  </Html>
);

const LoadedModel = ({ url, wireframe, materialColor, onStatsReady }) => {
  const { scene } = useGLTF(url);

  // Clone scene and materials so each model instance has isolated materials & transforms
  const clonedScene = useMemo(() => {
    const clone = scene.clone(true);
    clone.traverse((child) => {
      if (child.isMesh && child.material) {
        if (Array.isArray(child.material)) {
          child.material = child.material.map((m) => m.clone());
        } else {
          child.material = child.material.clone();
        }
      }
    });
    return clone;
  }, [scene]);

  // Store original material properties on first mount of this cloned scene
  const originalMaterialsRef = useRef(new WeakMap());

  useEffect(() => {
    // Auto-center and scale model to fit comfortably in a 3-unit bounding box
    const box = new THREE.Box3().setFromObject(clonedScene);
    const size = new THREE.Vector3();
    const center = new THREE.Vector3();
    box.getSize(size);
    box.getCenter(center);

    const maxDim = Math.max(size.x, size.y, size.z) || 1;
    const scaleFactor = 2.8 / maxDim;

    clonedScene.scale.setScalar(scaleFactor);
    clonedScene.position.set(
      -center.x * scaleFactor,
      -box.min.y * scaleFactor,
      -center.z * scaleFactor
    );

    let meshCount = 0;
    let vertexCount = 0;

    clonedScene.traverse((child) => {
      if (child.isMesh) {
        meshCount += 1;
        if (child.geometry?.attributes?.position) {
          vertexCount += child.geometry.attributes.position.count;
        }
        child.castShadow = true;
        child.receiveShadow = true;

        const materials = Array.isArray(child.material)
          ? child.material
          : [child.material];

        materials.forEach((mat) => {
          if (mat && !originalMaterialsRef.current.has(mat)) {
            originalMaterialsRef.current.set(mat, {
              wireframe: Boolean(mat.wireframe),
              color: mat.color ? mat.color.clone() : null,
              emissive: mat.emissive ? mat.emissive.clone() : null,
              emissiveIntensity: mat.emissiveIntensity ?? 1,
            });
          }
        });
      }
    });

    onStatsReady?.({ meshes: meshCount, vertices: vertexCount });
  }, [clonedScene, onStatsReady]);

  // Apply wireframe & material color overrides, or restore originals
  useEffect(() => {
    clonedScene.traverse((child) => {
      if (child.isMesh && child.material) {
        const materials = Array.isArray(child.material)
          ? child.material
          : [child.material];

        materials.forEach((mat) => {
          const orig = originalMaterialsRef.current.get(mat);
          if (!orig) return;

          mat.wireframe = wireframe ? true : orig.wireframe;

          if (mat.color) {
            if (materialColor) {
              mat.color.set(materialColor);
            } else if (orig.color) {
              mat.color.copy(orig.color);
            }
          }

          if (mat.emissive) {
            if (wireframe && !materialColor) {
              mat.emissive.set('#6366f1');
              mat.emissiveIntensity = 0.45;
            } else if (orig.emissive) {
              mat.emissive.copy(orig.emissive);
              mat.emissiveIntensity = orig.emissiveIntensity;
            }
          }
          mat.needsUpdate = true;
        });
      }
    });
  }, [clonedScene, wireframe, materialColor]);

  return <primitive object={clonedScene} />;
};

const CameraRig = ({ controlsRef, resetTrigger, zoomTrigger }) => {
  const { camera } = useThree();

  useEffect(() => {
    if (resetTrigger === 0) return;
    camera.position.set(4, 2.8, 4.5);
    if (controlsRef.current) {
      controlsRef.current.target.set(0, 1, 0);
      controlsRef.current.update();
    }
  }, [resetTrigger, camera, controlsRef]);

  useEffect(() => {
    if (!zoomTrigger || zoomTrigger.seq === 0 || !controlsRef.current) return;
    const factor = zoomTrigger.direction === 'in' ? 0.8 : 1.25;
    const target = controlsRef.current.target;
    const offset = camera.position.clone().sub(target).multiplyScalar(factor);
    // Clamp distance
    const dist = offset.length();
    if (dist >= 1.2 && dist <= 25) {
      camera.position.copy(target).add(offset);
      controlsRef.current.update();
    }
  }, [zoomTrigger, camera, controlsRef]);

  return null;
};

const ModelViewer = ({
  activeModel,
  settings,
  onStatsReady,
  resetTrigger,
  zoomTrigger,
}) => {
  const controlsRef = useRef(null);

  return (
    <div
      className="relative flex-1 h-full w-full overflow-hidden transition-colors duration-300"
      style={{ backgroundColor: settings.backgroundColor }}
    >
      {!activeModel ? (
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-6 pointer-events-none select-none">
          <div className="w-16 h-16 rounded-2xl bg-slate-800/70 border border-slate-700/70 flex items-center justify-center mb-4 shadow-xl">
            <FiBox className="w-8 h-8 text-indigo-400" />
          </div>
          <h2 className="text-base font-semibold text-slate-200">
            3D Viewport Ready
          </h2>
          <p className="text-xs text-slate-400 max-w-xs mt-1.5 leading-relaxed">
            Upload a <span className="text-indigo-400 font-medium">.glb</span> or{' '}
            <span className="text-indigo-400 font-medium">.gltf</span> product model
            from the left panel to inspect, orbit, and customize it in real time.
          </p>
        </div>
      ) : (
        <Canvas
          shadows
          dpr={[1, 2]}
          camera={{ position: [4, 2.8, 4.5], fov: 45, near: 0.1, far: 100 }}
          gl={{ antialias: true, preserveDrawingBuffer: true }}
        >
          <color attach="background" args={[settings.backgroundColor]} />

          {/* Lighting */}
          <ambientLight intensity={0.6} />
          <hemisphereLight intensity={0.4} groundColor="#1e293b" />
          <directionalLight
            position={[6, 10, 6]}
            intensity={1.5}
            castShadow
            shadow-mapSize-width={1024}
            shadow-mapSize-height={1024}
          />
          <directionalLight position={[-6, 4, -6]} intensity={0.5} />

          <Environment preset="city" />

          <ViewerErrorBoundary resetKey={activeModel.fileUrl}>
            <Suspense fallback={<LoadingIndicator />}>
              <LoadedModel
                url={activeModel.fileUrl}
                wireframe={settings.wireframe}
                materialColor={settings.materialColor}
                onStatsReady={onStatsReady}
              />
            </Suspense>
          </ViewerErrorBoundary>

          <ContactShadows
            position={[0, 0.001, 0]}
            opacity={0.45}
            scale={10}
            blur={2}
            far={4}
          />

          {settings.showGrid && (
            <Grid
              args={[20, 20]}
              cellSize={0.5}
              cellThickness={0.6}
              cellColor="#334155"
              sectionSize={2.5}
              sectionThickness={1}
              sectionColor="#475569"
              fadeDistance={18}
              fadeStrength={1}
              position={[0, 0, 0]}
            />
          )}

          <OrbitControls
            ref={controlsRef}
            makeDefault
            target={[0, 1, 0]}
            enableDamping
            dampingFactor={0.08}
            autoRotate={settings.autoRotate}
            autoRotateSpeed={2.0}
            minDistance={1.2}
            maxDistance={25}
          />

          <CameraRig
            controlsRef={controlsRef}
            resetTrigger={resetTrigger}
            zoomTrigger={zoomTrigger}
          />
        </Canvas>
      )}

      {/* Subtle Controls Hint */}
      {activeModel && (
        <div className="absolute bottom-4 left-4 pointer-events-none hidden sm:flex items-center gap-3 px-3 py-1.5 rounded-full bg-slate-900/75 backdrop-blur-md border border-slate-700/60 text-[11px] text-slate-300">
          <span>Left Drag: Orbit</span>
          <span className="text-slate-600">•</span>
          <span>Right Drag: Pan</span>
          <span className="text-slate-600">•</span>
          <span>Scroll: Zoom</span>
        </div>
      )}
    </div>
  );
};

export default ModelViewer;
