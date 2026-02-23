import { RouterProvider, createRouter, createRoute, createRootRoute } from "@tanstack/react-router";
import { Layout } from "./components/Layout";
import { HomePage } from "./pages/HomePage";
import { BrowsePage } from "./pages/BrowsePage";
import { TalkDetailPage } from "./pages/TalkDetailPage";
import { SubmitTalkPage } from "./pages/SubmitTalkPage";
import { Toaster } from "@/components/ui/sonner";

const rootRoute = createRootRoute({
  component: Layout,
});

const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/",
  component: HomePage,
});

const browseRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/browse",
  component: BrowsePage,
});

const talkDetailRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/talks/$talkId",
  component: TalkDetailPage,
});

const submitRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/submit",
  component: SubmitTalkPage,
});

const routeTree = rootRoute.addChildren([
  indexRoute,
  browseRoute,
  talkDetailRoute,
  submitRoute,
]);

const router = createRouter({ routeTree });

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}

export function App() {
  return (
    <>
      <RouterProvider router={router} />
      <Toaster position="top-center" />
    </>
  );
}
