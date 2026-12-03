"use client";

import { Suspense, useEffect, useState } from "react";
import { findOptionAndColor } from "@/data/catalog";
import { checkGlbAssetExists } from "@/lib/assets";
import type { MotorcycleConfig, SelectedPartsMap } from "@/types/configurator";
import { SafeGlbAssetMesh } from "./GlbAssetMesh";
import {
  ProceduralBaseMotorcycle,
  ProceduralPartSlot,
} from "./ProceduralMotorcycle";

interface MotorcycleAssemblyProps {
  bike: MotorcycleConfig;
  selectedParts: SelectedPartsMap;
  onAssetModeChange?: (mode: "glb" | "procedural") => void;
}

export function MotorcycleAssembly({
  bike,
  selectedParts,
  onAssetModeChange,
}: MotorcycleAssemblyProps) {
  const [availableFiles, setAvailableFiles] = useState<Record<string, boolean>>(
    {},
  );

  useEffect(() => {
    let cancelled = false;

    const filesToCheck = new Set<string>([bike.baseGlbFile]);
    for (const slot of bike.slots) {
      const current = selectedParts[slot.id];
      const { option } = findOptionAndColor(
        slot,
        current?.optionId,
        current?.colorId,
      );
      if (option.glbFile) {
        filesToCheck.add(option.glbFile);
      }
    }

    Promise.all(
      Array.from(filesToCheck).map(async (file) => {
        const exists = await checkGlbAssetExists(file);
        return [file, exists] as const;
      }),
    ).then((entries) => {
      if (cancelled) return;
      const next: Record<string, boolean> = {};
      let anyGlb = false;
      for (const [file, exists] of entries) {
        next[file] = exists;
        if (exists) anyGlb = true;
      }
      setAvailableFiles((prev) => ({ ...prev, ...next }));
      onAssetModeChange?.(anyGlb ? "glb" : "procedural");
    });

    return () => {
      cancelled = true;
    };
  }, [bike, selectedParts, onAssetModeChange]);

  const baseExists = Boolean(availableFiles[bike.baseGlbFile]);

  return (
    <group key={bike.id} position={[0, 0, 0]}>
      {/* Base Motor */}
      {baseExists ? (
        <Suspense
          fallback={
            <ProceduralBaseMotorcycle
              category={bike.category}
              bikeId={bike.id}
            />
          }
        >
          <SafeGlbAssetMesh
            fileName={bike.baseGlbFile}
            fallback={
              <ProceduralBaseMotorcycle
                category={bike.category}
                bikeId={bike.id}
              />
            }
          />
        </Suspense>
      ) : (
        <ProceduralBaseMotorcycle category={bike.category} bikeId={bike.id} />
      )}

      {/* Setiap Slot Part */}
      {bike.slots.map((slot) => {
        const current = selectedParts[slot.id];
        const { option, color } = findOptionAndColor(
          slot,
          current?.optionId,
          current?.colorId,
        );

        const partGlbExists = Boolean(availableFiles[option.glbFile]);
        const primaryHex = color?.hex ?? "#C81E1E";
        const secondaryHex = color?.secondaryHex;
        const finish = color?.finish ?? "glossy";

        const proceduralFallback = (
          <ProceduralPartSlot
            category={bike.category}
            bikeId={bike.id}
            slotId={slot.id}
            styleVariant={option.placeholderStyle}
            isStock={Boolean(option.isStock)}
            color={primaryHex}
            secondaryColor={secondaryHex}
            finish={finish}
          />
        );

        if (!partGlbExists) {
          return <group key={slot.id}>{proceduralFallback}</group>;
        }

        return (
          <group key={slot.id}>
            <Suspense fallback={proceduralFallback}>
              <SafeGlbAssetMesh
                fileName={option.glbFile}
                primaryHex={option.isStock ? null : primaryHex}
                secondaryHex={secondaryHex ?? null}
                finish={finish}
                fallback={proceduralFallback}
              />
            </Suspense>
          </group>
        );
      })}
    </group>
  );
}
