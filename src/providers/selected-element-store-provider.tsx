"use client";

import { type ReactNode, createContext, useRef, useContext } from "react";
import { useStore } from "zustand";

import {
  type ElementStore,
  createElementStore,
  initElementStore,
} from "@/stores/selected-element-store";

export type ElementStoreApi = ReturnType<typeof createElementStore>;

export const ElementStoreContext = createContext<ElementStoreApi | null>(null);

export interface ElementStoreProviderProps {
  children: ReactNode;
}

export const ElementStoreProvider = ({
  children,
}: ElementStoreProviderProps) => {
  const storeRef = useRef<ElementStoreApi>(
    createElementStore(initElementStore())
  );
  if (!storeRef.current) {
    storeRef.current = createElementStore(initElementStore());
  }

  return (
    <ElementStoreContext.Provider value={storeRef.current}>
      {children}
    </ElementStoreContext.Provider>
  );
};

export const useElementStore = <T,>(
  selector: (store: ElementStore) => T
): T => {
  const elementStoreContext = useContext(ElementStoreContext);

  if (!elementStoreContext) {
    throw new Error(`useElementStore must be used within ElementStoreProvider`);
  }

  return useStore(elementStoreContext, selector);
};
