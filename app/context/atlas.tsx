"use client";
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { usePathname } from "next/navigation";

export type Fragment = { en: string; zh: string; textEn: string; textZh: string };
const AtlasContext = createContext<{
  items: Fragment[] | null;
  setItems: (items: Fragment[] | null) => void;
} | null>(null);

export function AtlasProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<Fragment[] | null>(null);
  const path = usePathname();

  // Keep unlocked text only in this tab, for the duration of the visit.
  useEffect(() => {
    if (path !== "/fragments") setItems(null);
    const clear = () => setItems(null);
    window.addEventListener("pagehide", clear);
    return () => window.removeEventListener("pagehide", clear);
  }, [path]);

  return <AtlasContext.Provider value={{ items, setItems }}>{children}</AtlasContext.Provider>;
}

export function useAtlas() {
  const value = useContext(AtlasContext);
  if (!value) throw new Error("AtlasProvider is missing");
  return value;
}
