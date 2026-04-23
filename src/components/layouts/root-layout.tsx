import { useEffect } from "react";
import { Outlet } from "react-router";
import Navigation from "../app/navigation";
import { NavigationSection } from "../app/menu-navigation";
import { useAppStore } from "@/lib/store";
import { Footer } from "../app/footer";

const navigationData: NavigationSection[] = [
  {
    title: "Home",
    href: "/",
  },
  {
    title: "Workspaces",
    href: "/workspaces",
  },
  {
    title: "Personas",
    href: "/personas",
  },
];

export const RootLayout = () => {
  const initialize = useAppStore((state) => state.initialize);

  useEffect(() => {
    initialize();
  }, [initialize]);

  return (
    <div className="flex flex-col h-svh w-svw overflow-hidden">
      <section className="flex-1 p-4">
        <Outlet />
      </section>
      <Navigation navigationData={navigationData} />
      <Footer />
    </div>
  );
};
