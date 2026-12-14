import { useState } from "react";
import { Link } from "@tanstack/react-router";
import type { ModelDigits } from "@/data/digit-bom";
import { cn } from "@/lib/utils";

/** A model's digit parts, with one tab per configuration (Red / Amber…). */
export function DigitBomTable({ digits }: { digits: ModelDigits }) {
  const { configs, fromSheet } = digits;
  const [active, setActive] = useState(0);
  if (!configs.length) return null;
  const config = configs[Math.min(active, configs.length - 1)];

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-2">
        <h2 className="font-display text-lg tracking-wide">Digit BOM</h2>
        {configs.length > 1 ? (
          <div role="tablist" aria-label="Configuration" className="flex rounded-md border border-border p-0.5">
            {configs.map((c, i) => (
              <button
                key={c.name}
                type="button"
                role="tab"
                aria-selected={i === active}
                onClick={() => setActive(i)}
                className={cn(
                  "h-9 min-w-16 rounded-sm px-3 text-sm",
                  i === active ? "bg-surface text-fg" : "text-subtle hover:text-fg",
                )}
              >
                {c.name}
              </button>
            ))}
          </div>
        ) : (
          <span className="font-mono text-[11px] uppercase tracking-wider text-subtle">{config.name}</span>
        )}
      </div>
      <div className="mt-2 overflow-x-auto rounded-md border border-border">
        <table className="w-full text-left text-sm">
          <thead className="bg-surface font-mono text-[10px] uppercase tracking-wider text-subtle">
            <tr>
              <th className="px-3 py-2">Qty</th>
              <th className="px-3 py-2">Description</th>
              <th className="px-3 py-2">Part</th>
            </tr>
          </thead>
          <tbody>
            {config.lines.map((line, i) => (
              <tr key={`${line.part}-${i}`} className="border-t border-border">
                <td className="px-3 py-2 font-mono tabular-nums">
                  {line.qty ?? <span className="text-led" title="Quantity is blank in the digit sheet">?</span>}
                </td>
                <td className="px-3 py-2">{line.description}</td>
                <td className="px-3 py-2">
                  <Link to="/digits" search={{ q: line.part }} className="whitespace-nowrap font-mono text-xs hover:underline">
                    {line.part}
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-1.5 font-mono text-[11px] text-subtle">
        {fromSheet
          ? "Source: model digit lookup sheet. Quantities are per digit set."
          : "Not in the model digit lookup sheet yet — older data, not verified."}
        {config.name === "One only" ? " Quantities are for one unit." : ""}
      </p>
    </div>
  );
}
