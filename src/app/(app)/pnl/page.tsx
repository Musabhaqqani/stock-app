import { redirect } from "next/navigation";
import { loadSession } from "@/lib/session-data";
import { formatINR, formatPct, realisedPnl, totalRealised } from "@/lib/calc";
import { PageHeader } from "@/components/page-header";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";

function signed(value: number, text: string): string {
  return `${value >= 0 ? "+" : ""}${text}`;
}

export default async function PnlPage() {
  const session = await loadSession();
  if (!session) redirect("/login");

  const { sales } = session;
  const total = totalRealised(sales);
  const unknown = sales.filter((s) => realisedPnl(s) === null).length;

  return (
    <>
      <PageHeader
        title="Realised P&L"
        subtitle={`${sales.length} sale${sales.length === 1 ? "" : "s"}`}
      />

      <div className="flex flex-col gap-6 p-4 sm:p-6">
        <Card>
          <CardContent className="p-4">
            <div className="text-xs tracking-wide text-muted-foreground uppercase">
              Total realised
            </div>
            <div
              className={cn(
                "mt-1.5 font-mono text-2xl tabular-nums break-all",
                total !== null && (total >= 0 ? "text-under" : "text-destructive"),
              )}
            >
              {total === null ? "—" : signed(total, formatINR(total))}
            </div>
            <div className="mt-1 text-xs text-muted-foreground">
              {unknown > 0
                ? `Excludes ${unknown} sale${unknown === 1 ? "" : "s"} with no buy price`
                : "Sell price minus average buy price, per share sold"}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="font-display">Sales</CardTitle>
            <CardDescription>
              Every sell recorded with the ⇄ button on Holdings, newest first.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {sales.length === 0 ? (
              <p className="py-8 text-center text-sm text-muted-foreground">
                No sales yet — record one with the ⇄ button on a holding.
              </p>
            ) : (
              <ul className="divide-y divide-border">
                {sales.map((sale) => {
                  const r = realisedPnl(sale);
                  return (
                    <li key={sale.id} className="flex items-start gap-3 py-3 first:pt-0">
                      <div className="min-w-0 flex-1">
                        <div className="truncate font-medium">{sale.name}</div>
                        <div className="font-mono text-xs text-muted-foreground tabular-nums">
                          {sale.shares} × {formatINR(sale.price)} · cost{" "}
                          {sale.buyPrice > 0 ? formatINR(sale.buyPrice) : "—"} ·{" "}
                          {sale.soldAt.toLocaleDateString("en-IN", {
                            dateStyle: "medium",
                            timeZone: "Asia/Kolkata",
                          })}
                        </div>
                      </div>
                      <div className="shrink-0 text-right font-mono tabular-nums">
                        {r ? (
                          <>
                            <div className={r.pnl >= 0 ? "text-under" : "text-destructive"}>
                              {signed(r.pnl, formatINR(r.pnl))}
                            </div>
                            <div className="text-xs text-muted-foreground">
                              {signed(r.pct, formatPct(r.pct))}
                            </div>
                          </>
                        ) : (
                          <div className="text-xs text-muted-foreground">no buy price</div>
                        )}
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>
    </>
  );
}
