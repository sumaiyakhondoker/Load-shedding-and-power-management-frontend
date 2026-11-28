import { create } from "zustand";

type NavigationState = {
  mobileNavigationOpen: boolean;
  toggleMobileNavigation: () => void;
  closeMobileNavigation: () => void;
};

export const useNavigationStore = create<NavigationState>((set) => ({
  mobileNavigationOpen: false,
  toggleMobileNavigation: () =>
    set((state) => ({
      mobileNavigationOpen: !state.mobileNavigationOpen,
    })),
  closeMobileNavigation: () => set({ mobileNavigationOpen: false }),
}));
