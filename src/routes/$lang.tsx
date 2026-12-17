import { createFileRoute, notFound, Outlet } from "@tanstack/react-router";
import { SiteShell } from "@/components/site/SiteShell";
import { contentQuery } from "@/lib/queries";
import { isLang } from "@/lib/i18n";
import { useSite } from "@/lib/site";

export const Route = createFileRoute("/$lang")({
  beforeLoad: ({ params }) => {
    if (!isLang(params.lang)) throw notFound();
  },
  loader: ({ context }) => context.queryClient.ensureQueryData(contentQuery),
  component: LangLayout,
});

function LangLayout() {
  const { lang, c } = useSite();
  return (
    <SiteShell lang={lang} settings={c.settings}>
      <Outlet />
    </SiteShell>
  );
}
