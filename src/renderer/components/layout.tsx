import { useEffect, useState } from "react";
import type { ReactNode } from "react";

import { SystemAction } from "@/types/system";
import Navbar from "./navbar";

function Layout({ children }: { children: ReactNode }) {
  const [platform, setPlatform] = useState<NodeJS.Platform>("darwin");

  useEffect(() => {
    loadPlatform();
  }, []);

  async function loadPlatform() {
    const platformInfo = await window.electronAPI.systemAction(SystemAction.PLATFORM);

    if (platformInfo) {
      setPlatform(platformInfo);
    }
  }

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-background">
      {platform === "darwin" ? <Navbar /> : null}
      {children}
    </div>
  );
}

export default Layout;
