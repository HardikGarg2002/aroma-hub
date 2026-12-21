import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { OrderStatusBadge, PaymentStatusBadge } from "@/components/admin/OrderBadges";
import { requireAdmin } from "@/lib/admin/auth";
import { listOrderStatuses, listOrdersPage } from "@/lib/admin/orders";
import { formatDateTime, formatMoney } from "@/lib/admin/format";
import { ORDER_STATUSES, type OrderStatus } from "@/types/admin";
import { cn } from "@/lib/cn";

export const metadata: Metadata = { title: "Orders" };

const PAGE_SIZE = 50;
const PAGE_LINK = "rounded-md border border-line px-3 py-1.5 transition-colors hover:border-ink";

function ordersUrl(status: OrderStatus | undefined, page = 1) {
  const query = new URLSearchParams();
  if (status) query.set("status", status);
  if (page > 1) query.set("page", String(page));
  return query.size ? `/admin/orders?${query}` : "/admin/orders";
}

export default async function AdminOrdersPage({ searchParams }: PageProps<"/admin/orders">) {
  await requireAdmin();
  const { status: raw, page: rawPage } = await searchParams;
  const status = ORDER_STATUSES.find((s) => s === raw) as OrderStatus | undefined;

  const page = typeof rawPage === "string" && /^[1-9]\d{0,5}$/.test(rawPage) ? Number(rawPage) : 1;

  const [all, orders] = await Promise.all([listOrderStatuses(), listOrdersPage(page, PAGE_SIZE, status)]);
  const counts = Object.fromEntries(ORDER_STATUSES.map((s) => [s, all.filter((o) => o === s).length]));
  const total = status ? counts[status] : all.length;
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  if (page > pages) redirect(ordersUrl(status, pages));

  const tabs = [
    { label: "All", href: ordersUrl(undefined), active: !status, count: all.length },
    ...ORDER_STATUSES.map((s) => ({
      label: s,
      href: ordersUrl(s),
      active: status === s,
      count: counts[s],
    })),
  ];

  return (
    <>
      <AdminPageHeader title="Orders" description={`${all.length} orders`} />

      <nav aria-label="Filter by status" className="mt-6 flex flex-wrap gap-2">
        {tabs.map((t) => (
          <Link
            key={t.href}
            href={t.href}
            aria-current={t.active ? "page" : undefined}
            className={cn(
              "rounded-full border px-3 py-1 text-sm capitalize transition-colors",
              t.active ? "border-ink bg-ink text-bone" : "border-line text-ink-soft hover:border-ink",
            )}
          >
            {t.label} <span className="ml-1 tabular-nums opacity-60">{t.count}</span>
          </Link>
        ))}
      </nav>

      <div className="mt-6 overflow-x-auto rounded-lg border border-line bg-paper">
        <table className="w-full min-w-[860px] text-left text-sm">
          <thead className="border-b border-line bg-bone/60 text-[11px] font-medium uppercase tracking-[0.12em] text-muted">
            <tr>
              <th className="px-4 py-3">Order</th>
              <th className="px-4 py-3">Date</th>
              <th className="px-4 py-3">Customer</th>
              <th className="px-4 py-3 text-right">Items</th>
              <th className="px-4 py-3 text-right">Total</th>
              <th className="px-4 py-3">Payment</th>
              <th className="px-4 py-3">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {orders.map((o) => (
              <tr key={o.id} className="transition-colors hover:bg-bone/50">
                <td className="px-4 py-3">
                  <Link
                    href={`/admin/orders/${o.id}`}
                    className="font-mono font-medium underline-offset-4 hover:text-accent hover:underline"
                  >
                    #{o.order_number}
                  </Link>
                </td>
                <td className="whitespace-nowrap px-4 py-3 text-xs text-muted">{formatDateTime(o.created_at)}</td>
                <td className="px-4 py-3">
                  <p>{o.customer_name}</p>
                  <p className="text-xs text-muted">{o.customer_email}</p>
                </td>
                <td className="px-4 py-3 text-right tabular-nums text-ink-soft">
                  {o.items.reduce((n, it) => n + it.quantity, 0)}
                </td>
                <td className="px-4 py-3 text-right font-medium tabular-nums">{formatMoney(o.total, o.currency)}</td>
                <td className="px-4 py-3">
                  <PaymentStatusBadge status={o.payment_status} />
                </td>
                <td className="px-4 py-3">
                  <OrderStatusBadge status={o.status} />
                </td>
              </tr>
            ))}
            {orders.length === 0 && (
              <tr>
                <td colSpan={7} className="px-4 py-12 text-center text-muted">
                  No {status ?? ""} orders.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {pages > 1 && (
        <nav aria-label="Pages" className="mt-4 flex items-center justify-between gap-4 text-sm">
          <p className="tabular-nums text-muted">
            {(page - 1) * PAGE_SIZE + 1}–{Math.min(page * PAGE_SIZE, total)} of {total}
          </p>
          <div className="flex gap-2">
            {page > 1 && (
              <Link href={ordersUrl(status, page - 1)} className={PAGE_LINK}>
                ← Newer
              </Link>
            )}
            {page < pages && (
              <Link href={ordersUrl(status, page + 1)} className={PAGE_LINK}>
                Older →
              </Link>
            )}
          </div>
        </nav>
      )}
    </>
  );
}
