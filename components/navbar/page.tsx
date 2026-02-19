"use client";

import { Button } from "@/components/ui/button";

export default function Navbar({
  showNotes,
  onViewNotes,
  onBack,
}: {
  showNotes: boolean;
  onViewNotes: () => void;
  onBack: () => void;
}) {
  return (
    <nav className="w-full bg-white border-b border-black px-4 py-3 flex items-center justify-between sticky top-0 z-50">
      <h1 className="font-bold text-xl">Sticky Notes</h1>

      <div className="flex gap-2">
        {showNotes ? (
          <Button variant="secondary" onClick={onBack}>
            ← Back
          </Button>
        ) : (
          <Button onClick={onViewNotes}>View Notes</Button>
        )}
      </div>
    </nav>
  );
}
