import React from "react";
import ReactDOM from "react-dom/client";
import { Router } from "./pages/routes";
import "./styles/globals.css";
import { ThemeProvider } from "./components/theme-provider";
import { TooltipProvider } from "./components/ui/tooltip";

ReactDOM.createRoot(document.getElementById("root") as HTMLElement).render(
  <React.StrictMode>
    <ThemeProvider defaultTheme="system" storageKey="rusto-theme">
      <TooltipProvider>
        <Router />
      </TooltipProvider>
    </ThemeProvider>
  </React.StrictMode>,
);
