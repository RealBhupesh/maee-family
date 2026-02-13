const DEFAULT_API_BASES = ["http://localhost:5001", "http://127.0.0.1:5001", "http://localhost:5002", "http://127.0.0.1:5002"];
const API_BASE_ENV = (process.env.NEXT_PUBLIC_API_URL || "").trim();
const API_BASES = API_BASE_ENV ? [API_BASE_ENV] : DEFAULT_API_BASES;

export interface ProductVariant {
  id: string;
  color_name: string;
  color_hex: string;
  stock_quantity: number;
  images: string[];
}

export interface Product {
  id: string;
  title: string;
  name?: string;
  slug: string;
  description: string;
  base_price: number;
  price?: number;
  category: string;
  tags?: Array<{ name: string; slug: string }>;
  product_variants: ProductVariant[];
  variants?: ProductVariant[];
}

export interface ProductsResponse {
  success: boolean;
  count: number;
  data: Product[];
  tags?: Array<{ name: string; slug: string; usageCount?: number }>;
}

export interface OrderItem {
  product_id: string;
  name: string;
  color: string;
  quantity: number;
  price: number;
}

export interface CustomerDetails {
  name: string;
  email: string;
  phone: string;
}

export interface OrderData {
  customer_details: CustomerDetails;
  shipping_address: string;
  items: OrderItem[];
  total_amount: number;
  payment_method?: string;
}

export interface CheckoutResponse {
  success: boolean;
  orderId: string;
  orderNumber: string;
  total: number;
  paymentSession: {
    paymentId: string;
    sessionId: string;
    expiresAt: string;
    methods: string[];
  };
}

export interface PaymentConfirmResponse {
  success: boolean;
  message?: string;
  data: {
    paymentId: string;
    orderId: string;
    status: string;
    code?: string;
  };
}

export interface DeliveryTimelineResponse {
  success: boolean;
  data: {
    awbNumber: string;
    carrier: string;
    estimatedDelivery: string;
    currentStatus: string;
    timeline: Array<{
      status: string;
      time: string;
      note?: string | null;
    }>;
  };
}

class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
    this.name = "ApiError";
  }
}

async function handleResponse<T>(res: Response): Promise<T> {
  const data = await res.json().catch(() => ({ success: false, message: "Invalid response" }));
  if (!res.ok || data.success === false) {
    const message = data.error || data.message || `HTTP error ${res.status}`;
    throw new ApiError(message, res.status);
  }
  return data as T;
}

async function tryRequest<T>(paths: string[], init?: RequestInit): Promise<T> {
  let lastError: unknown = null;

  for (const base of API_BASES) {
    const normalizedBase = base.replace(/\/+$/, "");
    for (const path of paths) {
      try {
        const res = await fetch(`${normalizedBase}${path}`, {
          cache: "no-store",
          ...init,
        });
        return await handleResponse<T>(res);
      } catch (error) {
        lastError = error;
      }
    }
  }

  throw lastError instanceof Error ? lastError : new Error("API request failed");
}

export async function getAllProducts(): Promise<ProductsResponse> {
  return tryRequest<ProductsResponse>(["/api/v1/products", "/api/products"]);
}

export async function placeOrder(orderData: OrderData): Promise<CheckoutResponse> {
  const payload = {
    ...orderData,
    payment_method: orderData.payment_method || "ONLINE",
  };

  return tryRequest<CheckoutResponse>(["/api/v1/orders/checkout"], {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
}

export async function confirmMockPayment(input: {
  paymentId: string;
  orderId: string;
  method: string;
  cardNumber?: string;
}): Promise<PaymentConfirmResponse> {
  return tryRequest<PaymentConfirmResponse>(["/api/v1/payments/confirm"], {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
}

export async function getDeliveryTimeline(orderRef: string): Promise<DeliveryTimelineResponse> {
  const encoded = encodeURIComponent(orderRef);
  return tryRequest<DeliveryTimelineResponse>([
    `/api/v1/delivery/${encoded}/timeline`,
    `/api/v1/delivery/${encoded}`,
  ]);
}

export async function getOrderByRef(orderRef: string) {
  const encoded = encodeURIComponent(orderRef);
  return tryRequest<{ success: boolean; data: unknown }>([`/api/v1/orders/${encoded}`]);
}

export interface AuthSessionResponse {
  success: boolean;
  data: {
    user: {
      id: string;
      name: string;
      email: string;
      phone: string;
      role: string;
    };
    tokens: {
      accessToken: string;
      refreshToken: string;
      accessTokenExpiresAt: string;
      refreshTokenExpiresAt: string;
    };
  };
}

export interface AdminDashboardResponse {
  success: boolean;
  data: {
    today: {
      revenue: number;
      orders: number;
      newCustomers: number;
    };
    month: {
      revenue: number;
      orders: number;
    };
    inventory: {
      totalProducts: number | null;
      lowStock: number | null;
      outOfStock: number | null;
    };
    topProducts: Array<{ name: string; sold: number }>;
    recentOrders: Array<{
      id: string;
      customer: string;
      total: number;
      status: string;
      createdAt: string;
    }>;
    ordersByStatus: Record<string, number>;
  };
}

export interface AdminOrdersResponse {
  success: boolean;
  count: number;
  data: Array<{
    id: string;
    orderNumber?: string;
    customer_name: string;
    customer_email: string;
    customer_phone: string;
    total_amount: number;
    status: string;
    payment_status: string;
    created_at: string;
  }>;
}

export interface AdminOrderStatsResponse {
  success: boolean;
  stats: {
    total_orders: number;
    total_revenue: number;
    pending_orders: number;
    shipping_orders: number;
  };
}

function authHeaders(accessToken: string) {
  return {
    "Content-Type": "application/json",
    Authorization: `Bearer ${accessToken}`,
  };
}

export async function loginAdmin(email: string, password: string): Promise<AuthSessionResponse> {
  const response = await tryRequest<AuthSessionResponse>(["/api/v1/auth/login"], {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });

  if (String(response.data?.user?.role || "").toUpperCase() !== "ADMIN") {
    throw new ApiError("Admin access required", 403);
  }

  return response;
}

export async function getAdminDashboard(accessToken: string): Promise<AdminDashboardResponse> {
  return tryRequest<AdminDashboardResponse>(["/api/v1/admin/dashboard"], {
    headers: authHeaders(accessToken),
  });
}

export async function getAdminOrders(accessToken: string): Promise<AdminOrdersResponse> {
  return tryRequest<AdminOrdersResponse>(["/api/v1/admin/orders"], {
    headers: authHeaders(accessToken),
  });
}

export async function getAdminOrderStats(accessToken: string): Promise<AdminOrderStatsResponse> {
  return tryRequest<AdminOrderStatsResponse>(["/api/v1/admin/orders/stats"], {
    headers: authHeaders(accessToken),
  });
}

export async function updateAdminOrderStatus(
  accessToken: string,
  orderId: string,
  status: string,
): Promise<{ success: boolean; message: string }> {
  return tryRequest<{ success: boolean; message: string }>([`/api/v1/admin/orders/${encodeURIComponent(orderId)}/status`], {
    method: "PUT",
    headers: authHeaders(accessToken),
    body: JSON.stringify({ status }),
  });
}
