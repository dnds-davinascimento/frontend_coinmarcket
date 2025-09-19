// src/components/Common/LoaderOverlay.tsx
"use client";

import { useLoading } from "@/app/context/LoaderContext";

export default function LoaderOverlay() {
  const { isLoading } = useLoading();

  if (!isLoading) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black bg-opacity-50 flex items-center justify-center">
      <div className="text-white text-xl animate-pulse">Carregando...</div>
    </div>
  );
}
