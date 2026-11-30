import React, { lazy } from "react";
import { createRoot } from "react-dom/client";

const Home = lazy(() => import("./pages/home"));
const Setting = lazy(() => import("./pages/settings"));

const hashPath = window.location.hash.slice(1);

const root = createRoot(document.body);

root.render(hashPath === "home" ? <Home /> : <Setting />);
