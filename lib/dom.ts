"use client";

export const transitionViewIfSupported = (updateCb: () => any) => {
  if (typeof window === "undefined") {
    return;
  }
  if (window.matchMedia(`(prefers-reduced-motion: reduce)`).matches) {
    updateCb();
    return;
  }
  if ((document as any)?.startViewTransition) {
    (document as any).startViewTransition(updateCb);
  } else {
    updateCb();
  }
};
