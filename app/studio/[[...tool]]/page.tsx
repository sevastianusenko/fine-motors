"use client";

import dynamic from "next/dynamic";

// The Studio only runs in the browser. Skipping server rendering avoids the
// "window is not defined" errors that bots triggered by requesting /studio.
const Studio = dynamic(() => import("./Studio"), {
  ssr: false,
  loading: () => <div className="min-h-dvh bg-white" />,
});

export default function StudioPage() {
  return <Studio />;
}
