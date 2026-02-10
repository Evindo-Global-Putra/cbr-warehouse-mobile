import { create } from "zustand";

interface LocationState {
  userLocation: string;
  setUserLocation: (location: string) => void;
}

export const useLocationStore = create<LocationState>((set) => ({
  userLocation: "Jakarta", // Default fallback
  setUserLocation: (location) => set({ userLocation: location }),
}));
