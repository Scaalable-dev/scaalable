import { StrictMode, Suspense, lazy, useEffect, useState } from "react";
import { BrowserRouter } from "react-router-dom";
import { LazyMotion } from "framer-motion";

import App from "./App.jsx";

/* Deferred after first paint so motion features never block initial hero
   visibility or hydration. */
const loadMotionFeatures = () =>
  new Promise((resolve) => {
    const start = () =>
      import("./motionFeatures.js").then((module) => resolve(module.default));

    if (typeof window === "undefined") {
      start();
      return;
    }

    window.requestAnimationFrame(() => {
      if (typeof window.requestIdleCallback === "function") {
        window.requestIdleCallback(start, { timeout: 600 });
      } else {
        window.setTimeout(start, 1);
      }
    });
  });

const LazyToaster = lazy(() =>
  import("react-hot-toast").then((mod) => ({ default: mod.Toaster })),
);

const DeferredToaster = () => {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const rafId = window.requestAnimationFrame(() => {
      if (typeof window.requestIdleCallback === "function") {
        window.requestIdleCallback(() => setReady(true), { timeout: 1500 });
      } else {
        window.setTimeout(() => setReady(true), 200);
      }
    });
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  if (!ready) return null;

  return (
    <Suspense fallback={null}>
      <LazyToaster
        position="bottom-right"
        gutter={12}
        toastOptions={{
          duration: 4000,
          style: {
            background: "transparent",
            boxShadow: "none",
            padding: 0,
            border: "none",
          },
        }}
      />
    </Suspense>
  );
};

const RootTree = () => (
  <StrictMode>
    <BrowserRouter>
      <LazyMotion features={loadMotionFeatures} strict>
        <App />
      </LazyMotion>
      <DeferredToaster />
    </BrowserRouter>
  </StrictMode>
);

export default RootTree;
