import { Link } from "@tanstack/react-router";
import { SearchBox } from "@/components/lx/search-box";
import { Kicker, Page } from "@/components/site/page";

/** Shown for any address that doesn't match a page, model or part. */
export function NotFound({ what = "page" }: { what?: string }) {
  return (
    <Page className="space-y-5">
      <header className="flex flex-col gap-1.5">
        <Kicker>Not found</Kicker>
        <h1 className="font-display text-4xl tracking-tight">No such {what}</h1>
        <p className="max-w-xl text-sm text-muted">
          Check the number, or search for a model, digit part number or size.
        </p>
      </header>
      <SearchBox size="lg" />
      <div className="flex flex-wrap gap-2">
        <Link
          to="/"
          className="inline-flex h-11 items-center rounded-md border border-border px-3 text-sm hover:border-accent"
        >
          Lookup
        </Link>
        <Link
          to="/catalog"
          className="inline-flex h-11 items-center rounded-md border border-border px-3 text-sm hover:border-accent"
        >
          All models
        </Link>
      </div>
    </Page>
  );
}
