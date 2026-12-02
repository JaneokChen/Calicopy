import { lazy, Suspense } from "react";
import { createRoot } from "react-dom/client";

import { Toaster } from "@/renderer/components/ui/toast";
import { TooltipProvider } from "@/renderer/components/ui/tooltip";

const Home = lazy(() => import("./pages/home"));
const Setting = lazy(() => import("./pages/settings"));

const hashPath = window.location.hash.slice(1);
const isHome = hashPath === "home";

const colorScheme = window.matchMedia("(prefers-color-scheme: dark)");

function syncTheme() {
  document.documentElement.classList.toggle("dark", colorScheme.matches);
}

syncTheme();
colorScheme.addEventListener("change", syncTheme);

const root = createRoot(document.body);

root.render(
  <TooltipProvider delay={300}>
    <Toaster>
      <Suspense fallback={null}>{isHome ? <Home /> : <Setting />}</Suspense>
    </Toaster>
  </TooltipProvider>,
);
