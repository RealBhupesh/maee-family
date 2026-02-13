"use client";

import { useEffect, useMemo, useState } from "react";
import Header from "@/components/sections/header";
import Footer from "@/components/sections/footer";
import {
  getAdminDashboard,
  getAdminOrders,
  getAdminOrderStats,
  loginAdmin,
  updateAdminOrderStatus,
  type AdminDashboardResponse,
  type AdminOrderStatsResponse,
  type AdminOrdersResponse,
} from "@/lib/api";
import { Loader2, LogOut, RefreshCw, Shield, Save } from "lucide-react";

const ACCESS_TOKEN_KEY = "maiee_admin_access_token";

const ORDER_STATUS_OPTIONS = [
  "PENDING",
  "PAYMENT_PENDING",
  "CONFIRMED",
  "PROCESSING",
  "SHIPPED",
  "OUT_FOR_DELIVERY",
  "DELIVERED",
  "CANCELLED",
  "RETURN_REQUESTED",
  "RETURNED",
  "REFUNDED",
];

function formatCurrency(value: number) {
  return `₹${Number(value || 0).toLocaleString("en-IN")}`;
}

function formatDate(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function AdminDashboardPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [accessToken, setAccessToken] = useState("");
  const [authError, setAuthError] = useState("");
  const [dataError, setDataError] = useState("");
  const [authLoading, setAuthLoading] = useState(false);
  const [dataLoading, setDataLoading] = useState(false);
  const [savingOrderId, setSavingOrderId] = useState("");

  const [dashboard, setDashboard] = useState<AdminDashboardResponse["data"] | null>(null);
  const [orders, setOrders] = useState<AdminOrdersResponse["data"]>([]);
  const [stats, setStats] = useState<AdminOrderStatsResponse["stats"] | null>(null);
  const [statusDrafts, setStatusDrafts] = useState<Record<string, string>>({});

  useEffect(() => {
    if (typeof window === "undefined") return;
    const saved = window.localStorage.getItem(ACCESS_TOKEN_KEY) || "";
    if (!saved) return;
    setAccessToken(saved);
  }, []);

  const loadDashboard = async (token: string) => {
    setDataLoading(true);
    setDataError("");
    try {
      const [dash, ord, stat] = await Promise.all([
        getAdminDashboard(token),
        getAdminOrders(token),
        getAdminOrderStats(token),
      ]);
      setDashboard(dash.data);
      setOrders(ord.data || []);
      setStats(stat.stats);

      const nextDrafts: Record<string, string> = {};
      for (const order of ord.data || []) {
        nextDrafts[order.id] = order.status;
      }
      setStatusDrafts(nextDrafts);
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unable to load dashboard";
      setDataError(message);
      if (/auth|401|403|admin/i.test(message)) {
        setAccessToken("");
        if (typeof window !== "undefined") {
          window.localStorage.removeItem(ACCESS_TOKEN_KEY);
        }
      }
    } finally {
      setDataLoading(false);
    }
  };

  useEffect(() => {
    if (!accessToken) return;
    loadDashboard(accessToken);
  }, [accessToken]);

  const handleLogin = async (event: React.FormEvent) => {
    event.preventDefault();
    setAuthError("");
    setAuthLoading(true);
    try {
      const response = await loginAdmin(email, password);
      const token = response.data.tokens.accessToken;
      setAccessToken(token);
      if (typeof window !== "undefined") {
        window.localStorage.setItem(ACCESS_TOKEN_KEY, token);
      }
    } catch (error) {
      setAuthError(error instanceof Error ? error.message : "Login failed");
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = () => {
    setAccessToken("");
    setDashboard(null);
    setOrders([]);
    setStats(null);
    if (typeof window !== "undefined") {
      window.localStorage.removeItem(ACCESS_TOKEN_KEY);
    }
  };

  const handleSaveOrderStatus = async (orderId: string) => {
    const status = statusDrafts[orderId];
    if (!status || !accessToken) return;
    setSavingOrderId(orderId);
    setDataError("");
    try {
      await updateAdminOrderStatus(accessToken, orderId, status);
      await loadDashboard(accessToken);
    } catch (error) {
      setDataError(error instanceof Error ? error.message : "Failed to update order status");
    } finally {
      setSavingOrderId("");
    }
  };

  const pendingCount = stats?.pending_orders ?? 0;
  const shippingCount = stats?.shipping_orders ?? 0;
  const totalOrders = stats?.total_orders ?? orders.length;
  const totalRevenue = stats?.total_revenue ?? 0;

  const sortedOrders = useMemo(
    () =>
      [...orders].sort(
        (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
      ),
    [orders],
  );

  if (!accessToken) {
    return (
      <main className="min-h-screen bg-ivory">
        <Header />
        <section className="container mx-auto px-4 py-20 md:px-8">
          <div className="mx-auto max-w-xl rounded-3xl border border-border/60 bg-white p-8 shadow-premium md:p-10">
            <div className="mb-8 text-center">
              <span className="mb-3 inline-flex items-center gap-2 rounded-full bg-maroon/10 px-4 py-2 text-[11px] font-bold uppercase tracking-[0.2em] text-maroon">
                <Shield size={14} />
                Admin Access
              </span>
              <h1 className="text-4xl font-display text-maroon">Dashboard Login</h1>
              <p className="mt-3 text-[14px] text-charcoal/60">
                Sign in with an admin account to manage orders, payments, and delivery.
              </p>
            </div>

            <form className="space-y-4" onSubmit={handleLogin}>
              <input
                type="email"
                required
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="Admin Email"
                className="h-12 w-full rounded-xl border border-border/60 px-4 text-[14px] outline-none focus:border-maroon"
              />
              <input
                type="password"
                required
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="Password"
                className="h-12 w-full rounded-xl border border-border/60 px-4 text-[14px] outline-none focus:border-maroon"
              />
              <button
                type="submit"
                disabled={authLoading}
                className="inline-flex h-12 w-full items-center justify-center rounded-full bg-maroon text-[12px] font-bold uppercase tracking-[0.2em] text-white disabled:cursor-not-allowed disabled:bg-charcoal/40"
              >
                {authLoading ? <Loader2 size={16} className="animate-spin" /> : "Sign In"}
              </button>
            </form>

            {authError ? (
              <p className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                {authError}
              </p>
            ) : null}
          </div>
        </section>
        <Footer />
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-ivory">
      <Header />
      <section className="container mx-auto px-4 py-10 md:px-8 md:py-14">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-4xl font-display text-maroon">Admin Dashboard</h1>
            <p className="mt-2 text-[14px] text-charcoal/60">
              Operational overview for orders, revenue, and fulfillment.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => loadDashboard(accessToken)}
              disabled={dataLoading}
              className="inline-flex items-center gap-2 rounded-full border border-maroon/20 bg-white px-5 py-2.5 text-[11px] font-bold uppercase tracking-[0.18em] text-maroon hover:bg-maroon hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
            >
              <RefreshCw size={14} className={dataLoading ? "animate-spin" : ""} />
              Refresh
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-2 rounded-full border border-charcoal/20 bg-white px-5 py-2.5 text-[11px] font-bold uppercase tracking-[0.18em] text-charcoal hover:bg-charcoal hover:text-white"
            >
              <LogOut size={14} />
              Logout
            </button>
          </div>
        </div>

        {dataError ? (
          <div className="mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {dataError}
          </div>
        ) : null}

        <div className="mb-8 grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
          <div className="rounded-2xl border border-border/60 bg-white p-5 shadow-premium">
            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-charcoal/45">Total Revenue</p>
            <p className="mt-2 text-2xl font-display text-maroon">{formatCurrency(totalRevenue)}</p>
          </div>
          <div className="rounded-2xl border border-border/60 bg-white p-5 shadow-premium">
            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-charcoal/45">Total Orders</p>
            <p className="mt-2 text-2xl font-display text-maroon">{totalOrders}</p>
          </div>
          <div className="rounded-2xl border border-border/60 bg-white p-5 shadow-premium">
            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-charcoal/45">Pending Orders</p>
            <p className="mt-2 text-2xl font-display text-maroon">{pendingCount}</p>
          </div>
          <div className="rounded-2xl border border-border/60 bg-white p-5 shadow-premium">
            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-charcoal/45">Shipping Orders</p>
            <p className="mt-2 text-2xl font-display text-maroon">{shippingCount}</p>
          </div>
        </div>

        <div className="mb-8 grid grid-cols-1 gap-6 xl:grid-cols-2">
          <div className="rounded-2xl border border-border/60 bg-white p-6 shadow-premium">
            <h2 className="text-2xl font-display text-maroon">Today</h2>
            <div className="mt-4 grid grid-cols-3 gap-3">
              <div className="rounded-xl bg-ivory px-4 py-3">
                <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-charcoal/50">Revenue</p>
                <p className="mt-1 text-lg text-maroon">{formatCurrency(dashboard?.today?.revenue || 0)}</p>
              </div>
              <div className="rounded-xl bg-ivory px-4 py-3">
                <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-charcoal/50">Orders</p>
                <p className="mt-1 text-lg text-maroon">{dashboard?.today?.orders || 0}</p>
              </div>
              <div className="rounded-xl bg-ivory px-4 py-3">
                <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-charcoal/50">Customers</p>
                <p className="mt-1 text-lg text-maroon">{dashboard?.today?.newCustomers || 0}</p>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-border/60 bg-white p-6 shadow-premium">
            <h2 className="text-2xl font-display text-maroon">Orders By Status</h2>
            <div className="mt-4 flex flex-wrap gap-2">
              {Object.entries(dashboard?.ordersByStatus || {}).map(([status, count]) => (
                <span
                  key={status}
                  className="rounded-full border border-border/70 bg-ivory px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.1em] text-charcoal/75"
                >
                  {status.replace(/_/g, " ")}: {count}
                </span>
              ))}
            </div>
          </div>
        </div>

        <div className="mb-8 rounded-2xl border border-border/60 bg-white p-6 shadow-premium">
          <h2 className="text-2xl font-display text-maroon">Top Products</h2>
          <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
            {(dashboard?.topProducts || []).map((item) => (
              <div key={item.name} className="rounded-xl bg-ivory px-4 py-3">
                <p className="text-[13px] text-charcoal">{item.name}</p>
                <p className="mt-1 text-[11px] font-bold uppercase tracking-[0.14em] text-maroon">
                  Sold: {item.sold}
                </p>
              </div>
            ))}
            {!dashboard?.topProducts?.length && (
              <p className="text-sm text-charcoal/60">No product sales data yet.</p>
            )}
          </div>
        </div>

        <div className="rounded-2xl border border-border/60 bg-white p-6 shadow-premium">
          <h2 className="text-2xl font-display text-maroon">Recent Orders</h2>
          {dataLoading ? (
            <div className="mt-6 flex items-center gap-2 text-charcoal/60">
              <Loader2 size={16} className="animate-spin" />
              Loading orders...
            </div>
          ) : (
            <div className="mt-5 overflow-x-auto">
              <table className="min-w-full text-left">
                <thead>
                  <tr className="border-b border-border/70 text-[10px] font-bold uppercase tracking-[0.16em] text-charcoal/55">
                    <th className="px-3 py-3">Order</th>
                    <th className="px-3 py-3">Customer</th>
                    <th className="px-3 py-3">Total</th>
                    <th className="px-3 py-3">Created</th>
                    <th className="px-3 py-3">Status</th>
                    <th className="px-3 py-3">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {sortedOrders.map((order) => (
                    <tr key={order.id} className="border-b border-border/50">
                      <td className="px-3 py-4 text-[12px] font-semibold text-charcoal">
                        {order.orderNumber || order.id}
                      </td>
                      <td className="px-3 py-4 text-[12px] text-charcoal/75">
                        {order.customer_name || order.customer_email || "Guest"}
                      </td>
                      <td className="px-3 py-4 text-[12px] text-charcoal/75">
                        {formatCurrency(Number(order.total_amount || 0))}
                      </td>
                      <td className="px-3 py-4 text-[12px] text-charcoal/65">{formatDate(order.created_at)}</td>
                      <td className="px-3 py-4">
                        <select
                          value={statusDrafts[order.id] || order.status}
                          onChange={(event) =>
                            setStatusDrafts((prev) => ({ ...prev, [order.id]: event.target.value }))
                          }
                          className="h-9 rounded-lg border border-border/60 bg-white px-2 text-[12px] uppercase text-charcoal outline-none focus:border-maroon"
                        >
                          {ORDER_STATUS_OPTIONS.map((status) => (
                            <option key={status} value={status}>
                              {status.replace(/_/g, " ")}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="px-3 py-4">
                        <button
                          type="button"
                          onClick={() => handleSaveOrderStatus(order.id)}
                          disabled={savingOrderId === order.id}
                          className="inline-flex items-center gap-1.5 rounded-full bg-maroon px-4 py-2 text-[10px] font-bold uppercase tracking-[0.14em] text-white disabled:cursor-not-allowed disabled:bg-charcoal/40"
                        >
                          {savingOrderId === order.id ? (
                            <Loader2 size={12} className="animate-spin" />
                          ) : (
                            <Save size={12} />
                          )}
                          Save
                        </button>
                      </td>
                    </tr>
                  ))}
                  {!sortedOrders.length && (
                    <tr>
                      <td colSpan={6} className="px-3 py-8 text-center text-sm text-charcoal/60">
                        No orders found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>
      <Footer />
    </main>
  );
}
