import { createRoot, hydrateRoot } from "react-dom/client";

import "./styles/index.css";
import RootTree from "./RootTree.jsx";
import { preloadCurrentRoute } from "./routeModules";

const mount = async () => {
  const container = document.getElementById("root");
  if (!container) return;

  const hasPrerendered = container.hasChildNodes();

  if (hasPrerendered) {
    await preloadCurrentRoute(window.location.pathname);
    hydrateRoot(container, <RootTree />);
  } else {
    createRoot(container).render(<RootTree />);
  }
};

mount();
