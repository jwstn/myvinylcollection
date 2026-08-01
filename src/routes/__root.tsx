import * as Sentry from "@sentry/tanstackstart-react";
import { TanStackDevtools } from "@tanstack/react-devtools";
import type { QueryClient } from "@tanstack/react-query";
import { createRootRouteWithContext, HeadContent, Scripts } from "@tanstack/react-router";
import { TanStackRouterDevtoolsPanel } from "@tanstack/react-router-devtools";
import { ThemeProvider, useTheme } from "next-themes";
import { useEffect } from "react";
import { CommandMenu } from "#/components/command-menu";
import { StatusAnnouncer } from "#/components/status-announcer";
import { Toaster } from "#/components/ui/sonner";
import TanStackQueryDevtools from "../integrations/tanstack-query/devtools";
import appCss from "../styles.css?url";

interface MyRouterContext {
  queryClient: QueryClient;
}

export const Route = createRootRouteWithContext<MyRouterContext>()({
  head: () => ({
    meta: [
      {
        charSet: "utf-8",
      },
      {
        name: "viewport",
        content: "width=device-width, initial-scale=1",
      },
      {
        title: "MyVinylCollection",
      },
      {
        name: "description",
        content: "Track, organize, and explore your vinyl record collection.",
      },
      {
        property: "og:title",
        content: "MyVinylCollection",
      },
      {
        property: "og:description",
        content: "Track, organize, and explore your vinyl record collection.",
      },
      {
        property: "og:type",
        content: "website",
      },
      {
        name: "twitter:card",
        content: "summary",
      },
      {
        name: "twitter:title",
        content: "MyVinylCollection",
      },
      {
        name: "twitter:description",
        content: "Track, organize, and explore your vinyl record collection.",
      },
      {
        property: "og:image",
        content: "/og-image.png",
      },
      {
        name: "twitter:image",
        content: "/og-image.png",
      },
    ],
    links: [
      {
        rel: "stylesheet",
        href: appCss,
      },
    ],
  }),
  shellComponent: RootDocument,
});

function ThemeHotkey() {
  const { setTheme, theme } = useTheme();
  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      const target = event.target as HTMLElement;
      if (
        target.tagName === "INPUT" ||
        target.tagName === "TEXTAREA" ||
        target.tagName === "SELECT" ||
        target.isContentEditable
      ) {
        return;
      }
      if (event.key === "d" && !event.metaKey && !event.ctrlKey && !event.altKey) {
        const resolved =
          theme === "system" ? (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light") : theme;
        setTheme(resolved === "dark" ? "light" : "dark");
      }
    }
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [setTheme, theme]);
  return null;
}

function RootDocument({ children }: { children: React.ReactNode }) {
  return (
    <Sentry.ErrorBoundary
      fallback={({ error }) => (
        <div className="p-8 text-center">
          <h1 className="text-2xl font-bold text-red-600">Something went wrong</h1>
          <pre className="mt-4 text-sm text-muted-foreground">
            {error instanceof Error ? error.message : String(error)}
          </pre>
        </div>
      )}
    >
      <html lang="en" suppressHydrationWarning>
        <head>
          <HeadContent />
        </head>
        <body className="w-dvw h-dvh">
          <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
            {/*<ThemeHotkey />*/}
            <StatusAnnouncer />
            {/*<CommandMenu />*/}
            <main className="mx-auto container">
              {children}
              <Toaster position="bottom-right" richColors />
            </main>
          </ThemeProvider>
          <TanStackDevtools
            config={{
              position: "bottom-right",
            }}
            plugins={[
              {
                name: "Tanstack Router",
                render: <TanStackRouterDevtoolsPanel />,
              },
              TanStackQueryDevtools,
            ]}
          />
          <Scripts />
        </body>
      </html>
    </Sentry.ErrorBoundary>
  );
}
