import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  useRouterState,
  HeadContent,
  Scripts,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";
import { Toaster } from "@/components/ui/sonner";
import { supabase } from "@/integrations/supabase/client";

import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";
import { t, type Lang } from "../lib/i18n";

/** Brand page for 404 and errors: navy, serif headline, five-line staff closed by a double barline. Language follows the URL. */
function StavePage({ code, title, children }: { code: string; title: string; children: ReactNode }) {
  return (
    <main className="flex min-h-screen flex-col bg-background">
      <div className="mx-auto w-full max-w-[1400px] px-6 py-5 md:px-10">
        <span className="font-display text-2xl tracking-tight">Alina Dzięcioł</span>
      </div>
      <div className="mx-auto flex w-full max-w-[1400px] flex-1 flex-col justify-center px-6 pb-24 pt-10 md:px-10">
        <span className="label text-burgundy-light">{code}</span>
        <div aria-hidden className="relative mt-8 h-16 md:h-24">
          <div className="absolute inset-y-0 left-0 right-[15px] flex flex-col justify-between">
            {[0, 1, 2, 3, 4].map((l) => <span key={l} className="block h-px bg-border" />)}
          </div>
          <div className="absolute inset-y-0 right-0 flex gap-[5px]">
            <span className="block h-full w-[2px] bg-foreground" />
            <span className="block h-full w-[8px] bg-foreground" />
          </div>
        </div>
        <h1 className="mt-10 max-w-4xl font-display text-5xl leading-none md:text-8xl">{title}</h1>
        <div className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-3">{children}</div>
      </div>
    </main>
  );
}

function usePageLang(): Lang {
  return useRouterState({ select: (s) => (/^\/en(\/|$)/.test(s.location.pathname) ? "en" : "pl") });
}

function NotFoundComponent() {
  const lang = usePageLang();
  const d = t(lang);
  return (
    <StavePage code="404" title={d.lost}>
      <Link to="/$lang" params={{ lang }} className="btn-primary">{d.backHome}</Link>
      <Link to="/$lang/works" params={{ lang }} className="link-action">{d.seeWorks} →</Link>
    </StavePage>
  );
}

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  console.error(error);
  const router = useRouter();
  const lang = usePageLang();
  const d = t(lang);
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <StavePage code={lang === "en" ? "Error" : "Błąd"} title={d.failed}>
      <button type="button" className="btn-primary" onClick={() => { router.invalidate(); reset(); }}>{d.retry}</button>
      <a href={`/${lang}`} className="link-action">{d.backHome}</a>
    </StavePage>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    // Replace these placeholders with the app's name and description when first building the app.
    // Each content route, / included, must still set its own head(). Never add og:image or
    // twitter:image here: every page without its own would inherit the root's preview image.
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "Alina Dzięcioł | Composer" },
      { name: "description", content: "Alina Dzięcioł, kompozytorka. Muzyka współczesna, kameralna i elektroniczna." },
      { name: "author", content: "Alina Dzięcioł" },
                  { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      { rel: "stylesheet", href: "https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=JetBrains+Mono:wght@400&family=Work+Sans:wght@400;500&display=swap" },
      {
        rel: "stylesheet",
        href: appCss,
      },
      { rel: "icon", href: "/favicon.png", type: "image/png" },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  const lang = usePageLang();
  return (
    <html lang={lang}>
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  const router = useRouter();
  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((event) => {
      if (event !== "SIGNED_IN" && event !== "SIGNED_OUT" && event !== "USER_UPDATED") return;
      router.invalidate();
      if (event !== "SIGNED_OUT") queryClient.invalidateQueries();
    });
    return () => data.subscription.unsubscribe();
  }, [router, queryClient]);

  return (
    <QueryClientProvider client={queryClient}>
      {/* Required: nested routes render here. Removing <Outlet /> breaks all child routes. */}
      <Outlet />
      <Toaster />
    </QueryClientProvider>
  );
}
