import {
  AlarmElement,
  TopologyElementSummary,
  EventLogFilterType,
} from "@/utils/types";
import { createStore } from "zustand/vanilla";

export type ElementState = {
  selectedElement: AlarmElement | null;
  eventLogFilter: EventLogFilterType | null;
  elementSummary: TopologyElementSummary | null;
};

export type ElementActions = {
  setSelectedElement: (payload: AlarmElement) => void;
  setEventLogFilter: (payload: EventLogFilterType | null) => void;
  setElementSummary: (payload: TopologyElementSummary | null) => void;
};

export type ElementStore = ElementActions & ElementState;

export const initElementStore = (): ElementState => {
  return {
    selectedElement: null,
    eventLogFilter: null,
    elementSummary: null,
  };
};

export const defaultInitState: ElementState = {
  selectedElement: null,
  eventLogFilter: null,
  elementSummary: null,
};

export const createElementStore = (
  initState: ElementState = defaultInitState
) => {
  return createStore<ElementStore>()((set) => ({
    ...initState,
    setSelectedElement: (payload) => set(() => ({ selectedElement: payload })),
    setEventLogFilter: (payload) => set(() => ({ eventLogFilter: payload })),
    setElementSummary: (payload) => set(() => ({ elementSummary: payload })),
  }));
};
