"use client";

import { createContext, useContext } from "react";

const RealAssetsContext = createContext<{ hasRealPouch: boolean }>({
  hasRealPouch: false,
});

export function RealAssetsProvider({
  hasRealPouch,
  children,
}: {
  hasRealPouch: boolean;
  children: React.ReactNode;
}) {
  return (
    <RealAssetsContext.Provider value={{ hasRealPouch }}>
      {children}
    </RealAssetsContext.Provider>
  );
}

export function useRealAssets() {
  return useContext(RealAssetsContext);
}
