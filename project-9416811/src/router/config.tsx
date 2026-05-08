import type { RouteObject } from "react-router-dom";
import NotFound from "../pages/NotFound";
import Home from "../pages/home/page";
import ScanPage from "../pages/scan/page";
import RootPage from "../pages/root/page";

const routes: RouteObject[] = [
  {
    path: "/",
    element: <Home />,
  },
  {
    path: "/scan",
    element: <ScanPage />,
  },
  {
    path: "/root",
    element: <RootPage />,
  },
  {
    path: "*",
    element: <NotFound />,
  },
];

export default routes;