import { lazy } from "react";

export { default, default as InsightsPage } from "./BlogPage";
export const ArticlePage = lazy(() => import("./ArticlePage"));
