import { lazy, Suspense, useEffect } from "react";
import { QueryClient } from "@tanstack/react-query";
import { PersistQueryClientProvider } from "@tanstack/react-query-persist-client";
import { createSyncStoragePersister } from "@tanstack/query-sync-storage-persister";
import { collectionQuery, settingsQuery } from "@/content/hooks";
import { Redirect, Route, Switch, useLocation } from "wouter";
import Home from "@/pages/Home";
import Education, { LessonPage } from "@/pages/Education";
import Blog, { PostPage } from "@/pages/Blog";
import Brokers from "@/pages/Brokers";
import LegalCenter, { LegalPage } from "@/pages/Legal";
import NotFound from "@/pages/NotFound";

const Admin = lazy(() => import("@/admin/Admin"));
const queryClient = new QueryClient({ defaultOptions: { queries: { retry: 1, refetchOnWindowFocus: false, gcTime: 7 * 86_400_000 } } });

/* Public content is kept in the browser, so a returning visitor sees pages
   immediately while fresh content loads quietly in the background. */
function safeStorage() {
  try {
    window.localStorage.setItem("etw-probe", "1");
    window.localStorage.removeItem("etw-probe");
    return window.localStorage;
  } catch {
    return undefined;
  }
}
const persister = createSyncStoragePersister({ storage: safeStorage(), key: "etw-content" });
const persistOptions = {
  persister,
  maxAge: 7 * 86_400_000,
  buster: "3",
  dehydrateOptions: { shouldDehydrateQuery: (q: { queryKey: readonly unknown[]; state: { status: string } }) => q.state.status === "success" && (q.queryKey[0] === "settings" || q.queryKey[0] === "collection") },
};

/** Loads the lesson and post lists in the background, so those pages open instantly. */
function Preload() {
  useEffect(() => {
    const run = () => {
      queryClient.prefetchQuery(collectionQuery("lessons"));
      queryClient.prefetchQuery(collectionQuery("posts"));
      queryClient.prefetchQuery(collectionQuery("brokers"));
      queryClient.prefetchQuery(settingsQuery("propFirmCards"));
    };
    const idle = (window as { requestIdleCallback?: (cb: () => void) => number }).requestIdleCallback;
    if (idle) idle(run);
    else window.setTimeout(run, 1200);
  }, []);
  return null;
}

function ScrollReset() {
  const [location] = useLocation();
  useEffect(() => {
    if (!window.location.hash) window.scrollTo(0, 0);
  }, [location]);
  return null;
}

export default function App() {
  return (
    <PersistQueryClientProvider client={queryClient} persistOptions={persistOptions}>
      <ScrollReset />
      <Preload />
      <Switch>
        <Route path="/" component={Home} />
        <Route path="/education" component={Education} />
        <Route path="/education/:id" component={LessonPage} />
        <Route path="/blog" component={Blog} />
        <Route path="/blog/:id" component={PostPage} />
        <Route path="/brokers" component={Brokers} />
        <Route path="/legal" component={LegalCenter} />
        <Route path="/legal/:slug" component={LegalPage} />
        <Route path="/admin" nest>
          <Suspense fallback={<div className="grid min-h-dvh place-items-center bg-navy-deep text-white/60">Loading admin…</div>}>
            <Admin />
          </Suspense>
        </Route>
        <Route path="/trading-journal"><Redirect to="/" replace /></Route>
        <Route path="/blog-admin"><Redirect to="/admin" replace /></Route>
        <Route component={NotFound} />
      </Switch>
    </PersistQueryClientProvider>
  );
}
