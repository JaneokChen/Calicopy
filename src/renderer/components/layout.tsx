import { useEffect, useState } from "react";
import Navbar from "./navbar";
import { SystemAction } from "@/types/system";

function Layout({ children }: { children: React.ReactNode }) {
  const [platform, setPlatform] = useState<NodeJS.Platform>("darwin");

  useEffect(() => {
    loadPlatform();
  }, []);

  async function loadPlatform() {
    const platformInfo = await window.electronAPI.systemAction(
      SystemAction.PLATFORM,
    );

    if (platformInfo) {
      setPlatform(platformInfo);
    }
  }

  return (
    <>
      {platform === "darwin" ? <Navbar /> : null}
      {children}
    </>
  );
}

export default Layout;
