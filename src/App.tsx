import { lazy, Suspense, useEffect } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Redirect, Route, Switch, useLocation } from "wouter";
import Home from "@/pages/Home";
import Education, { LessonPage } from "@/pages/Education";
import Blog, { PostPage } from "@/pages/Blog";
import Brokers from "@/pages/Brokers";
import LegalCenter, { LegalPage } from "@/pages/Legal";
import NotFound from "@/pages/NotFound";

const Admin = lazy(() => import("@/admin/Admin"));
const queryClient = new QueryClient({ defaultOptions: { queries: { retry: 1, refetchOnWindowFocus: false } } });

function ScrollReset() {
  const [location] = useLocation();
  useEffect(() => {
    if (!window.location.hash) window.scrollTo(0, 0);
  }, [location]);
  return null;
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ScrollReset />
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
    </QueryClientProvider>
  );
}
