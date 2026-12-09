"use client";

import { useEffect, useState } from "react";

// Returns true only after the component has mounted in the browser.
// This prevents server/client HTML mismatches when reading localStorage.
export function useHydrated(): boolean {
  const [isHydrated, setIsHydrated] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsHydrated(true);
    }, 0);

    return () => clearTimeout(timer);
  }, []);

  return isHydrated;
}
