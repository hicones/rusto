import { createBrowserRouter } from "react-router";
import { RouterProvider } from "react-router/dom";
import Home from "./home";
import { RootLayout } from "@/components/layouts/root-layout";
import Workspaces from "./workspaces";
import Personas from "./personas";

const router = createBrowserRouter([
  {
    path: "/",
    element: <RootLayout />,
    children: [
      { index: true, element: <Home /> },
      { path: "workspaces", element: <Workspaces /> },
      { path: "personas", element: <Personas /> },
    ],
  },
]);

export function Router() {
  return <RouterProvider router={router} />;
}
