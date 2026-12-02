import { GearIcon, InfoIcon } from "@phosphor-icons/react";
import { useState } from "react";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/renderer/components/ui/tabs";
import About from "./about";
import General from "./general";

type SettingsTab = "general" | "about";

function getInitialTab(): SettingsTab {
  return window.location.hash.split("/")[1] === "about" ? "about" : "general";
}

function Settings() {
  const { changeWindowTitle } = window.electronAPI;
  const [tab, setTab] = useState<SettingsTab>(getInitialTab);

  function handleTabChange(value: string) {
    const nextTab: SettingsTab = value === "about" ? "about" : "general";

    setTab(nextTab);
    changeWindowTitle(nextTab);
  }

  return (
    <Tabs value={tab} onValueChange={handleTabChange} className="h-screen gap-0">
      <header className="flex shrink-0 items-center justify-between gap-4 border-b bg-background px-4 py-3">
        <div className="flex items-center gap-2">
          <GearIcon className="text-muted-foreground" />
          <span className="font-heading text-sm font-medium">Settings</span>
        </div>

        <TabsList>
          <TabsTrigger value="general">
            <GearIcon data-icon="inline-start" />
            General
          </TabsTrigger>
          <TabsTrigger value="about">
            <InfoIcon data-icon="inline-start" />
            About
          </TabsTrigger>
        </TabsList>
      </header>

      <main className="min-h-0 flex-1 overflow-y-auto p-6">
        <TabsContent value="general">
          <General />
        </TabsContent>
        <TabsContent value="about">
          <About />
        </TabsContent>
      </main>
    </Tabs>
  );
}

export default Settings;
