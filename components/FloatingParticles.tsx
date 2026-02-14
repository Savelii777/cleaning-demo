'use client';

/**
 * Lightweight ambient background — pure CSS animations, zero JS overhead.
 * Uses will-change: transform + GPU-composited properties only.
 */
export default function FloatingParticles() {
  return (
    <div className="fixed inset-0 pointer-events-none z-0" aria-hidden="true">
      <div className="ambient-blob blob-1" />
      <div className="ambient-blob blob-2" />
      <div className="ambient-blob blob-3" />
    </div>
  );
}
