"use client";

import { Code, Folder, MenuIcon } from "lucide-react";

import { Button } from "@/components/ui/button";

import MenuDropdown from "@/components/app/menu-dropdown";
import type { NavigationSection } from "@/components/app/menu-dropdown";

import MenuNavigation from "./menu-navigation";
import { Link } from "react-router";
import { revealItemInDir } from "@tauri-apps/plugin-opener";
import { invoke } from "@tauri-apps/api/core";
import { useAppStore } from "@/lib/store";

type NavigationProps = {
  navigationData: NavigationSection[];
};

const Navigation = ({ navigationData }: NavigationProps) => {
  const activeWorkspaceId = useAppStore((state) => state.activeWorkspaceId);

  const openIDE = async () => {
    try {
      const activeWorkspace = useAppStore
        .getState()
        .workspaces.find((w) => w.id === activeWorkspaceId);
      await invoke("open_ide", { path: activeWorkspace?.path });
    } catch (error) {
      console.error("Failed to open IDE:", error);
    }
  };

  const openFolder = async () => {
    try {
      const activeWorkspace = useAppStore
        .getState()
        .workspaces.find((w) => w.id === activeWorkspaceId);

      if (activeWorkspace?.path) {
        revealItemInDir(activeWorkspace.path);
      }
    } catch (error) {
      console.error("Failed to open folder:", error);
    }
  };

  return (
    <div className="absolute top-4 left-1/2 -translate-x-1/2 z-10 h-17.5 w-full font-mono flex max-w-2xl items-center justify-between gap-6 px-4 sm:px-6 lg:px-8 bg-foreground/3 rounded-full shadow-sm backdrop-blur-xl">
      <Link to="/" className="flex items-center gap-3">
        <span className="text-xl font-bold">Rusto.</span>
      </Link>

      <MenuNavigation
        navigationData={navigationData}
        className="max-lg:hidden"
      />

      <div className="flex gap-2 items-center">
        <Button
          variant="outline"
          className="max-sm:hidden"
          size="icon"
          onClick={() => openIDE()}
        >
          <Code />
          <span className="sr-only">Open IDE</span>
        </Button>
        <Button
          variant="outline"
          className="max-sm:hidden"
          size="icon"
          onClick={() => openFolder()}
        >
          <Folder />
          <span className="sr-only">Open Folder</span>
        </Button>

        <MenuDropdown
          align="end"
          navigationData={navigationData}
          trigger={
            <Button variant="outline" size="icon" className="lg:hidden">
              <MenuIcon />
              <span className="sr-only">Menu</span>
            </Button>
          }
        />
      </div>
    </div>
  );
};

export default Navigation;
