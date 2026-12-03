"use client";

import { Component, type ReactNode, useEffect, useMemo } from "react";
import { useGLTF } from "@react-three/drei";
import {
  DRACO_DECODER_PATH,
  applyStandardMaterials,
  disposeObject3D,
  getModelAssetUrl,
} from "@/lib/assets";
import type { MaterialFinish } from "@/types/configurator";

interface GlbAssetMeshProps {
  fileName: string;
  primaryHex?: string | null;
  secondaryHex?: string | null;
  finish?: MaterialFinish;
  castShadow?: boolean;
  receiveShadow?: boolean;
}

function GlbAssetMeshInner({
  fileName,
  primaryHex = null,
  secondaryHex = null,
  finish = "glossy",
  castShadow = true,
  receiveShadow = true,
}: GlbAssetMeshProps) {
  const url = getModelAssetUrl(fileName);
  const gltf = useGLTF(url, DRACO_DECODER_PATH);

  const clonedScene = useMemo(() => {
    const clone = gltf.scene.clone(true);
    clone.traverse((node) => {
      if ("isMesh" in node && node.isMesh) {
        node.castShadow = castShadow;
        node.receiveShadow = receiveShadow;
      }
    });
    applyStandardMaterials(clone, primaryHex, secondaryHex, finish);
    return clone;
  }, [gltf.scene, primaryHex, secondaryHex, finish, castShadow, receiveShadow]);

  useEffect(() => {
    return () => {
      disposeObject3D(clonedScene);
    };
  }, [clonedScene]);

  return <primitive object={clonedScene} />;
}

interface ErrorBoundaryProps {
  fallback: ReactNode;
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

class GlbErrorBoundary extends Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

export function SafeGlbAssetMesh(
  props: GlbAssetMeshProps & { fallback: ReactNode },
) {
  const { fallback, ...rest } = props;
  return (
    <GlbErrorBoundary fallback={fallback}>
      <GlbAssetMeshInner {...rest} />
    </GlbErrorBoundary>
  );
}
