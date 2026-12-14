import { ExternalLink, FileText } from "lucide-react";

/**
 * One document as a single tappable row that opens the PDF in a new tab.
 *
 * PDFs are not embedded in the page: Android browsers won't render a PDF
 * inside a page, iPhones show only its first page, and every embed starts a
 * download on a cell connection before anyone asked for it.
 */
export function DocLink({ label, href, note }: { label: string; href: string; note?: string }) {
  return (
    <a
      href={encodeURI(href)}
      target="_blank"
      rel="noreferrer"
      className="flex min-h-12 items-center gap-3 border-b border-border px-3 py-2 text-sm last:border-b-0 hover:bg-surface"
    >
      <FileText className="size-4 shrink-0 text-subtle" />
      <span className="min-w-0 flex-1">
        <span className="block truncate">{label}</span>
        {note ? <span className="block font-mono text-[11px] text-subtle">{note}</span> : null}
      </span>
      <ExternalLink className="size-3.5 shrink-0 text-subtle" />
    </a>
  );
}
