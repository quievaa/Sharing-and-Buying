"use client";

import * as React from "react";
import type {
  DigitalProduct,
  SharingPool,
  CartItem,
  Order,
  OrderStatus,
  DeliveredCredential,
  StoreUser,
  ToastMessage,
  SupportTicket,
  SupportMessage,
  GmailStockItem,
  ProductReview,
} from "@/types/store";
import { INITIAL_ACCOUNTS } from "@/data/accounts";

// Only lightweight client UI data (cart/wishlist) stays in localStorage;
// the authenticated user comes from the HttpOnly session cookie via /api/bootstrap,
// and all catalog, stock, orders, vault, reviews, pools & tickets live in SQLite via Prisma APIs.
const CLIENT_SESSION_KEYS = {
  CART: "kt_cart_v2",
  WISHLIST: "kt_wishlist_v2",
};

interface BootstrapPayload {
  currentUser?: StoreUser | null;
  products: DigitalProduct[];
  sharingPools: SharingPool[];
  orders: Order[];
  vault: DeliveredCredential[];
  gmailStock: GmailStockItem[];
  supportTickets: SupportTicket[];
}

interface StoreContextValue {
  products: DigitalProduct[];
  sharingPools: SharingPool[];
  cart: CartItem[];
  wishlist: string[];
  orders: Order[];
  vault: DeliveredCredential[];
  currentUser: StoreUser | null;
  dbLoading: boolean;
  refreshStore: () => Promise<void>;
  cartOpen: boolean;
  setCartOpen: (open: boolean) => void;
  toasts: ToastMessage[];
  dismissToast: (id: string) => void;
  pushToast: (toast: Omit<ToastMessage, "id">) => void;

  // Cart
  addToCart: (
    productId: string,
    options?: {
      variantId?: string;
      quantity?: number;
      upgradeEmail?: string;
      customPrice?: number;
      customLabel?: string;
      sharingPoolId?: string;
      openDrawer?: boolean;
    }
  ) => void;
  updateCartQuantity: (
    productId: string,
    variantId: string,
    quantity: number
  ) => void;
  removeFromCart: (productId: string, variantId: string) => void;
  clearCart: () => void;
  cartCount: number;
  cartSubtotal: number;

  // Sharing pools
  joinSharingPool: (poolId: string) => void;
  addSharingPool: (pool: Omit<SharingPool, "id">) => Promise<void>;
  deleteSharingPool: (poolId: string) => Promise<void>;

  // Reset all DB data to clean zero state
  resetAllData: () => Promise<void>;

  // Wishlist
  toggleWishlist: (productId: string) => void;

  // Orders & Vault
  placeOrder: (
    payload: Omit<Order, "id" | "createdAt" | "status">
  ) => Promise<{ order: Order; credentials: DeliveredCredential[] } | null>;
  updateOrderStatus: (orderId: string, status: OrderStatus) => Promise<void>;
  requestWarranty: (credentialId: string) => Promise<void>;

  // Admin inventory management
  addProduct: (
    product: Omit<
      DigitalProduct,
      "id" | "reviews" | "rating" | "reviewCount" | "soldCount"
    >
  ) => Promise<void>;
  updateProduct: (
    productId: string,
    updated: Partial<DigitalProduct>
  ) => Promise<void>;
  updateProductStock: (productId: string, stock: number) => Promise<void>;
  deleteProduct: (productId: string) => Promise<void>;

  // Real Gmail Stock Pool (email|password)
  gmailStock: GmailStockItem[];
  importGmailStock: (rawLines: string) => Promise<number>;
  deleteGmailStockItem: (id: string) => Promise<void>;

  // Customer Reviews
  addProductReview: (
    productId: string,
    review: Omit<ProductReview, "id" | "date">
  ) => Promise<void>;

  // AI -> Human Support Tickets
  supportTickets: SupportTicket[];
  createSupportTicket: (payload: {
    customerName: string;
    customerTelegram: string;
    orderCode?: string;
    reason: string;
    messages: SupportMessage[];
  }) => Promise<SupportTicket | null>;
  appendTicketMessage: (
    ticketId: string,
    message: Omit<SupportMessage, "id" | "timestamp">
  ) => Promise<void>;
  resolveSupportTicket: (ticketId: string) => Promise<void>;

  // Auth (real bcrypt + SQLite User table)
  loginUser: (
    email: string,
    password: string
  ) => Promise<{ ok: boolean; error?: string }>;
  registerUser: (payload: {
    fullName: string;
    email: string;
    password: string;
    telegramHandle?: string;
  }) => Promise<{ ok: boolean; error?: string }>;
  logoutUser: () => Promise<void>;
}

const StoreContext = React.createContext<StoreContextValue | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [products, setProducts] =
    React.useState<DigitalProduct[]>(INITIAL_ACCOUNTS);
  const [sharingPools, setSharingPools] = React.useState<SharingPool[]>([]);
  const [cart, setCart] = React.useState<CartItem[]>([]);
  const [wishlist, setWishlist] = React.useState<string[]>([]);
  const [orders, setOrders] = React.useState<Order[]>([]);
  const [vault, setVault] = React.useState<DeliveredCredential[]>([]);
  const [currentUser, setCurrentUser] = React.useState<StoreUser | null>(null);
  const [cartOpen, setCartOpen] = React.useState(false);
  const [toasts, setToasts] = React.useState<ToastMessage[]>([]);
  const [supportTickets, setSupportTickets] = React.useState<SupportTicket[]>(
    []
  );
  const [gmailStock, setGmailStock] = React.useState<GmailStockItem[]>([]);
  const [dbLoading, setDbLoading] = React.useState(true);
  const [sessionHydrated, setSessionHydrated] = React.useState(false);

  const dismissToast = React.useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const pushToast = React.useCallback((toast: Omit<ToastMessage, "id">) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-2), { ...toast, id }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3400);
  }, []);

  const refreshStore = React.useCallback(async () => {
    try {
      const res = await fetch("/api/bootstrap", { cache: "no-store" });
      if (!res.ok) return;
      const data = (await res.json()) as BootstrapPayload;
      setCurrentUser(data.currentUser ?? null);
      if (Array.isArray(data.products)) setProducts(data.products);
      if (Array.isArray(data.sharingPools)) setSharingPools(data.sharingPools);
      if (Array.isArray(data.orders)) setOrders(data.orders);
      if (Array.isArray(data.vault)) setVault(data.vault);
      if (Array.isArray(data.gmailStock)) setGmailStock(data.gmailStock);
      if (Array.isArray(data.supportTickets)) {
        setSupportTickets(data.supportTickets);
      }
    } catch (error: unknown) {
      console.warn(
        "[store] Bootstrap fetch failed; retaining fallback state:",
        error instanceof Error ? error.message : error
      );
    } finally {
      setDbLoading(false);
    }
  }, []);

  // Load lightweight client session (cart/wishlist/user) + authoritative SQLite DB on mount
  React.useEffect(() => {
    try {
      const savedCart = localStorage.getItem(CLIENT_SESSION_KEYS.CART);
      if (savedCart) setCart(JSON.parse(savedCart));

      const savedWishlist = localStorage.getItem(CLIENT_SESSION_KEYS.WISHLIST);
      if (savedWishlist) setWishlist(JSON.parse(savedWishlist));

      // Drop the legacy client-stored user; identity now comes from the signed cookie.
      localStorage.removeItem("kt_user_v2");
    } catch (error: unknown) {
      console.warn(
        "[store] Failed to hydrate client session from storage:",
        error instanceof Error ? error.message : error
      );
    } finally {
      setSessionHydrated(true);
    }

    void refreshStore();
  }, [refreshStore]);

  React.useEffect(() => {
    if (!sessionHydrated) return;
    try {
      localStorage.setItem(CLIENT_SESSION_KEYS.CART, JSON.stringify(cart));
      localStorage.setItem(
        CLIENT_SESSION_KEYS.WISHLIST,
        JSON.stringify(wishlist)
      );
    } catch (error: unknown) {
      console.warn(
        "[store] Failed to persist client session to storage:",
        error instanceof Error ? error.message : error
      );
    }
  }, [cart, wishlist, sessionHydrated]);

  const addToCart = React.useCallback(
    (
      productId: string,
      options?: {
        variantId?: string;
        quantity?: number;
        upgradeEmail?: string;
        customPrice?: number;
        customLabel?: string;
        sharingPoolId?: string;
        openDrawer?: boolean;
      }
    ) => {
      const product = products.find((p) => p.id === productId);
      if (!product) return;

      const qty = options?.quantity ?? 1;
      const variant =
        product.variants.find((v) => v.id === options?.variantId) ??
        product.variants[0];
      const variantId = options?.sharingPoolId
        ? `pool-${options.sharingPoolId}`
        : variant?.id ?? "default";
      const variantLabel =
        options?.customLabel ?? variant?.label ?? "Gói tiêu chuẩn";
      const unitPrice = options?.customPrice ?? variant?.price ?? product.price;
      const resolvedPlanType = options?.sharingPoolId
        ? "SHARED_SLOT"
        : variant?.planType ?? product.accountType;
      const resolvedHasWarranty = options?.sharingPoolId
        ? true
        : variant?.hasWarranty ?? product.hasWarranty !== false;

      setCart((prev) => {
        const existingIndex = prev.findIndex(
          (item) => item.productId === productId && item.variantId === variantId
        );
        if (existingIndex >= 0) {
          const updated = [...prev];
          updated[existingIndex] = {
            ...updated[existingIndex],
            quantity: updated[existingIndex].quantity + qty,
            upgradeEmail:
              options?.upgradeEmail || updated[existingIndex].upgradeEmail,
          };
          return updated;
        }
        return [
          ...prev,
          {
            productId,
            variantId,
            variantLabel,
            unitPrice,
            quantity: qty,
            upgradeEmail: options?.upgradeEmail,
            sharingPoolId: options?.sharingPoolId,
            planType: resolvedPlanType,
            hasWarranty: resolvedHasWarranty,
          },
        ];
      });

      if (options?.openDrawer) setCartOpen(true);

      pushToast({
        title: "Đã thêm gói tài khoản vào giỏ",
        description: `${product.name} (${variantLabel})`,
        variant: "success",
      });
    },
    [products, pushToast]
  );

  const joinSharingPool = React.useCallback(
    (poolId: string) => {
      const pool = sharingPools.find((p) => p.id === poolId);
      if (!pool) return;
      if (pool.filledSlots >= pool.totalSlots) {
        pushToast({
          title: "Nhóm mua chung đã đủ slot",
          description: "Vui lòng chọn nhóm khác đang còn chỗ trống.",
          variant: "error",
        });
        return;
      }

      addToCart(pool.productId, {
        sharingPoolId: pool.id,
        customPrice: pool.pricePerSlot,
        customLabel: `Share Slot • ${pool.planName} (${pool.durationLabel})`,
        openDrawer: true,
      });
    },
    [sharingPools, addToCart, pushToast]
  );

  const addSharingPool = React.useCallback(
    async (pool: Omit<SharingPool, "id">) => {
      try {
        const res = await fetch("/api/sharing-pools", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(pool),
        });
        const data = await res.json();
        if (!res.ok) {
          pushToast({
            title: data.error || "Không thể tạo nhóm mua chung",
            variant: "error",
          });
          return;
        }
        setSharingPools((prev) => [data.pool as SharingPool, ...prev]);
        pushToast({
          title: "Đã tạo nhóm mua chung mới",
          description: data.pool.planName,
          variant: "success",
        });
      } catch {
        pushToast({
          title: "Lỗi kết nối cơ sở dữ liệu",
          variant: "error",
        });
      }
    },
    [pushToast]
  );

  const deleteSharingPool = React.useCallback(
    async (poolId: string) => {
      try {
        const res = await fetch(
          `/api/sharing-pools/${encodeURIComponent(poolId)}`,
          { method: "DELETE" }
        );
        if (!res.ok) return;
        setSharingPools((prev) => prev.filter((p) => p.id !== poolId));
        pushToast({ title: "Đã xóa nhóm mua chung", variant: "info" });
      } catch {
        pushToast({ title: "Không thể xóa nhóm mua chung", variant: "error" });
      }
    },
    [pushToast]
  );

  const resetAllData = React.useCallback(async () => {
    try {
      const res = await fetch("/api/admin/reset", { method: "POST" });
      const data = await res.json();
      if (!res.ok) {
        pushToast({
          title: data.error || "Không thể reset dữ liệu",
          variant: "error",
        });
        return;
      }
      setCart([]);
      setWishlist([]);
      setOrders([]);
      setVault([]);
      setGmailStock([]);
      setSupportTickets([]);
      setSharingPools([]);
      setProducts(data.products as DigitalProduct[]);
      try {
        localStorage.removeItem(CLIENT_SESSION_KEYS.CART);
        localStorage.removeItem(CLIENT_SESSION_KEYS.WISHLIST);
      } catch (error: unknown) {
        console.warn(
          "[store] Failed to clear client storage during reset:",
          error instanceof Error ? error.message : error
        );
      }
      pushToast({
        title: "Đã reset toàn bộ Database về trống (0)",
        description: "Đơn hàng, tồn kho, kho Gmail, đánh giá và ticket đã về 0.",
        variant: "info",
      });
    } catch {
      pushToast({ title: "Lỗi kết nối khi reset dữ liệu", variant: "error" });
    }
  }, [pushToast]);

  const updateCartQuantity = React.useCallback(
    (productId: string, variantId: string, quantity: number) => {
      setCart((prev) => {
        if (quantity <= 0) {
          return prev.filter(
            (item) =>
              !(item.productId === productId && item.variantId === variantId)
          );
        }
        return prev.map((item) =>
          item.productId === productId && item.variantId === variantId
            ? { ...item, quantity }
            : item
        );
      });
    },
    []
  );

  const removeFromCart = React.useCallback(
    (productId: string, variantId: string) => {
      setCart((prev) =>
        prev.filter(
          (item) =>
            !(item.productId === productId && item.variantId === variantId)
        )
      );
    },
    []
  );

  const clearCart = React.useCallback(() => setCart([]), []);

  const toggleWishlist = React.useCallback(
    (productId: string) => {
      const product = products.find((p) => p.id === productId);
      setWishlist((prev) => {
        const exists = prev.includes(productId);
        pushToast({
          title: exists
            ? "Đã bỏ khỏi danh sách lưu"
            : "Đã lưu tài khoản yêu thích",
          description: product?.name,
          variant: "info",
        });
        return exists
          ? prev.filter((id) => id !== productId)
          : [...prev, productId];
      });
    },
    [products, pushToast]
  );

  const placeOrder = React.useCallback(
    async (payload: Omit<Order, "id" | "createdAt" | "status">) => {
      try {
        const joinedPoolIds = cart
          .map((c) => c.sharingPoolId)
          .filter((id): id is string => Boolean(id));

        const res = await fetch("/api/orders", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            ...payload,
            joinedPoolIds,
          }),
        });
        const data = await res.json();
        if (!res.ok) {
          pushToast({
            title: "Không thể hoàn tất đơn hàng",
            description: data.error || "Vui lòng kiểm tra lại thông tin.",
            variant: "error",
          });
          return null;
        }

        const order = data.order as Order;
        const credentials = data.credentials as DeliveredCredential[];

        setOrders((prev) => [order, ...prev]);
        setVault((prev) => [...credentials, ...prev]);
        if (Array.isArray(data.products)) setProducts(data.products);
        if (Array.isArray(data.sharingPools)) setSharingPools(data.sharingPools);
        if (Array.isArray(data.gmailStock)) setGmailStock(data.gmailStock);
        if (data.updatedUser) setCurrentUser(data.updatedUser as StoreUser);
        setCart([]);

        pushToast(
          order.status === "PENDING"
            ? {
                title: "Đã tạo đơn hàng — đang chờ xác nhận thanh toán",
                description: `Đơn ${order.id} sẽ được giao sau khi Admin xác nhận chuyển khoản.`,
                variant: "info",
              }
            : {
                title: "Thanh toán & Giao tài khoản thành công!",
                description: `Đơn ${order.id} đã lưu vào Database & kích hoạt trong Kho Tài Khoản.`,
                variant: "success",
              }
        );

        return { order, credentials };
      } catch {
        pushToast({
          title: "Lỗi kết nối máy chủ",
          description: "Không thể tạo đơn hàng lúc này.",
          variant: "error",
        });
        return null;
      }
    },
    [cart, pushToast]
  );

  const updateOrderStatus = React.useCallback(
    async (orderId: string, status: OrderStatus) => {
      try {
        const res = await fetch(`/api/orders/${encodeURIComponent(orderId)}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ status }),
        });
        const data = await res.json();
        if (!res.ok) {
          pushToast({
            title: data.error || "Không thể cập nhật đơn hàng",
            variant: "error",
          });
          return;
        }
        setOrders((prev) =>
          prev.map((ord) =>
            ord.id === orderId ? (data.order as Order) : ord
          )
        );
        // Admin marked a PENDING order DELIVERED -> server fulfilled it; merge the new state.
        if (Array.isArray(data.credentials) && data.credentials.length > 0) {
          setVault((prev) => [...(data.credentials as DeliveredCredential[]), ...prev]);
        }
        if (Array.isArray(data.products)) setProducts(data.products);
        if (Array.isArray(data.sharingPools)) setSharingPools(data.sharingPools);
        if (Array.isArray(data.gmailStock)) setGmailStock(data.gmailStock);
        pushToast({
          title: "Đã cập nhật trạng thái đơn",
          description: `${orderId} -> ${status}`,
          variant: "info",
        });
      } catch {
        pushToast({ title: "Lỗi kết nối khi cập nhật đơn", variant: "error" });
      }
    },
    [pushToast]
  );

  const requestWarranty = React.useCallback(
    async (credentialId: string) => {
      try {
        const res = await fetch(
          `/api/credentials/${encodeURIComponent(credentialId)}/warranty`,
          { method: "PATCH" }
        );
        const data = await res.json();
        if (!res.ok) {
          pushToast({
            title: data.error || "Không thể gửi yêu cầu bảo hành",
            variant: "error",
          });
          return;
        }
        setVault((prev) =>
          prev.map((item) =>
            item.id === credentialId
              ? (data.credential as DeliveredCredential)
              : item
          )
        );
        pushToast({
          title: "Đã gửi yêu cầu bảo hành 1 đổi 1",
          description: "Kỹ thuật viên sẽ cấp tài khoản thay thế trong 5 - 10 phút.",
          variant: "info",
        });
      } catch {
        pushToast({ title: "Lỗi kết nối khi gửi bảo hành", variant: "error" });
      }
    },
    [pushToast]
  );

  const addProduct = React.useCallback(
    async (
      newProduct: Omit<
        DigitalProduct,
        "id" | "reviews" | "rating" | "reviewCount" | "soldCount"
      >
    ) => {
      try {
        const res = await fetch("/api/products", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(newProduct),
        });
        const data = await res.json();
        if (!res.ok) {
          pushToast({
            title: data.error || "Không thể thêm gói tài khoản",
            variant: "error",
          });
          return;
        }
        const created = data.product as DigitalProduct;
        setProducts((prev) => [created, ...prev]);
        pushToast({
          title: "Đã thêm gói tài khoản mới",
          description: created.name,
          variant: "success",
        });
      } catch {
        pushToast({ title: "Lỗi kết nối khi thêm sản phẩm", variant: "error" });
      }
    },
    [pushToast]
  );

  const updateProductStock = React.useCallback(
    async (productId: string, stock: number) => {
      const nextStock = Math.max(0, Math.floor(stock));
      // Optimistic update for snappy +/- buttons
      setProducts((prev) =>
        prev.map((p) => (p.id === productId ? { ...p, stock: nextStock } : p))
      );
      try {
        const res = await fetch(
          `/api/products/${encodeURIComponent(productId)}`,
          {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ stock: nextStock }),
          }
        );
        if (res.ok) {
          const data = await res.json();
          setProducts((prev) =>
            prev.map((p) =>
              p.id === productId ? (data.product as DigitalProduct) : p
            )
          );
        }
      } catch {
        void refreshStore();
      }
    },
    [refreshStore]
  );

  const updateProduct = React.useCallback(
    async (productId: string, updated: Partial<DigitalProduct>) => {
      try {
        const res = await fetch(
          `/api/products/${encodeURIComponent(productId)}`,
          {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(updated),
          }
        );
        const data = await res.json();
        if (!res.ok) {
          pushToast({
            title: data.error || "Không thể cập nhật gói tài khoản",
            variant: "error",
          });
          return;
        }
        setProducts((prev) =>
          prev.map((p) =>
            p.id === productId ? (data.product as DigitalProduct) : p
          )
        );
        pushToast({
          title: "Đã lưu thay đổi vào Database",
          variant: "success",
        });
      } catch {
        pushToast({ title: "Lỗi kết nối khi cập nhật gói", variant: "error" });
      }
    },
    [pushToast]
  );

  const deleteProduct = React.useCallback(
    async (productId: string) => {
      try {
        const res = await fetch(
          `/api/products/${encodeURIComponent(productId)}`,
          { method: "DELETE" }
        );
        if (!res.ok) return;
        setProducts((prev) => prev.filter((p) => p.id !== productId));
        pushToast({ title: "Đã xóa gói tài khoản", variant: "info" });
      } catch {
        pushToast({ title: "Không thể xóa gói tài khoản", variant: "error" });
      }
    },
    [pushToast]
  );

  const importGmailStock = React.useCallback(
    async (rawLines: string) => {
      try {
        const res = await fetch("/api/gmail-stock", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ rawLines }),
        });
        const data = await res.json();
        if (!res.ok || !data.addedCount) {
          pushToast({
            title: "Không nhận diện được dòng Gmail hợp lệ",
            description:
              data.error ||
              "Dùng định dạng: email@gmail.com|matkhau (mỗi dòng 1 tài khoản).",
            variant: "error",
          });
          return 0;
        }

        const addedItems = data.items as GmailStockItem[];
        setGmailStock((prev) => [...addedItems, ...prev]);

        if (typeof data.updatedProductStock === "number") {
          setProducts((prev) =>
            prev.map((p) =>
              p.id === "acc-gemini-pro"
                ? { ...p, stock: data.updatedProductStock }
                : p
            )
          );
        }

        pushToast({
          title: `Đã nhập ${addedItems.length} tài khoản Gmail vào Database`,
          description:
            "Đã tự động cộng tồn kho và sẵn sàng xuất khi có khách mua.",
          variant: "success",
        });
        return addedItems.length;
      } catch {
        pushToast({
          title: "Lỗi kết nối khi nhập kho Gmail",
          variant: "error",
        });
        return 0;
      }
    },
    [pushToast]
  );

  const deleteGmailStockItem = React.useCallback(
    async (id: string) => {
      try {
        const res = await fetch(
          `/api/gmail-stock/${encodeURIComponent(id)}`,
          { method: "DELETE" }
        );
        const data = await res.json();
        if (!res.ok) return;
        setGmailStock((prev) => prev.filter((item) => item.id !== id));
        if (typeof data.updatedProductStock === "number") {
          setProducts((prev) =>
            prev.map((p) =>
              p.id === "acc-gemini-pro"
                ? { ...p, stock: data.updatedProductStock }
                : p
            )
          );
        }
        pushToast({ title: "Đã xóa tài khoản khỏi kho", variant: "info" });
      } catch {
        pushToast({ title: "Không thể xóa tài khoản khỏi kho", variant: "error" });
      }
    },
    [pushToast]
  );

  const addProductReview = React.useCallback(
    async (productId: string, review: Omit<ProductReview, "id" | "date">) => {
      try {
        const res = await fetch(
          `/api/products/${encodeURIComponent(productId)}/reviews`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(review),
          }
        );
        const data = await res.json();
        if (!res.ok) {
          pushToast({
            title: data.error || "Không thể gửi đánh giá",
            variant: "error",
          });
          return;
        }
        setProducts((prev) =>
          prev.map((p) =>
            p.id === productId ? (data.product as DigitalProduct) : p
          )
        );
        pushToast({
          title: "Cảm ơn bạn đã gửi đánh giá!",
          variant: "success",
        });
      } catch {
        pushToast({ title: "Lỗi kết nối khi gửi đánh giá", variant: "error" });
      }
    },
    [pushToast]
  );

  const createSupportTicket = React.useCallback(
    async (payload: {
      customerName: string;
      customerTelegram: string;
      orderCode?: string;
      reason: string;
      messages: SupportMessage[];
    }) => {
      try {
        const res = await fetch("/api/tickets", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        const data = await res.json();
        if (!res.ok) {
          pushToast({
            title: data.error || "Không thể tạo phiên hỗ trợ",
            variant: "error",
          });
          return null;
        }
        const ticket = data.ticket as SupportTicket;
        setSupportTickets((prev) => [ticket, ...prev]);
        pushToast({
          title: `Đã chuyển nhân viên CSKH (${ticket.id})`,
          description: "Nhân viên hỗ trợ đã tiếp nhận lịch sử chat của bạn.",
          variant: "success",
        });
        return ticket;
      } catch {
        pushToast({
          title: "Lỗi kết nối khi chuyển nhân viên CSKH",
          variant: "error",
        });
        return null;
      }
    },
    [pushToast]
  );

  const appendTicketMessage = React.useCallback(
    async (
      ticketId: string,
      message: Omit<SupportMessage, "id" | "timestamp">
    ) => {
      try {
        const res = await fetch(
          `/api/tickets/${encodeURIComponent(ticketId)}/messages`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(message),
          }
        );
        const data = await res.json();
        if (!res.ok) return;
        setSupportTickets((prev) =>
          prev.map((t) =>
            t.id === ticketId ? (data.ticket as SupportTicket) : t
          )
        );
      } catch {
        pushToast({ title: "Không thể gửi tin nhắn", variant: "error" });
      }
    },
    [pushToast]
  );

  const resolveSupportTicket = React.useCallback(
    async (ticketId: string) => {
      try {
        const res = await fetch(
          `/api/tickets/${encodeURIComponent(ticketId)}`,
          {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ status: "RESOLVED" }),
          }
        );
        const data = await res.json();
        if (!res.ok) return;
        setSupportTickets((prev) =>
          prev.map((t) =>
            t.id === ticketId ? (data.ticket as SupportTicket) : t
          )
        );
        pushToast({
          title: `Đã đóng phiên hỗ trợ ${ticketId}`,
          variant: "info",
        });
      } catch {
        pushToast({ title: "Không thể đóng phiên hỗ trợ", variant: "error" });
      }
    },
    [pushToast]
  );

  const loginUser = React.useCallback(
    async (email: string, password: string) => {
      try {
        const res = await fetch("/api/auth/login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, password }),
        });
        const data = await res.json();
        if (!res.ok) {
          return { ok: false, error: data.error || "Đăng nhập thất bại." };
        }
        const user = data.user as StoreUser;
        setCurrentUser(user);
        await refreshStore();
        pushToast({
          title: "Đăng nhập thành công",
          description: `Chào mừng ${user.fullName} quay lại KT.`,
          variant: "success",
        });
        return { ok: true };
      } catch {
        return { ok: false, error: "Lỗi kết nối máy chủ." };
      }
    },
    [pushToast, refreshStore]
  );

  const registerUser = React.useCallback(
    async (payload: {
      fullName: string;
      email: string;
      password: string;
      telegramHandle?: string;
    }) => {
      try {
        const res = await fetch("/api/auth/register", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        const data = await res.json();
        if (!res.ok) {
          return { ok: false, error: data.error || "Đăng ký thất bại." };
        }
        const user = data.user as StoreUser;
        setCurrentUser(user);
        await refreshStore();
        pushToast({
          title: "Đăng ký tài khoản thành công",
          description: `Chào mừng ${user.fullName} gia nhập KT Store!`,
          variant: "success",
        });
        return { ok: true };
      } catch {
        return { ok: false, error: "Lỗi kết nối máy chủ." };
      }
    },
    [pushToast, refreshStore]
  );

  const logoutUser = React.useCallback(async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } catch (error: unknown) {
      console.warn(
        "[store] Logout request failed offline; clearing local state:",
        error instanceof Error ? error.message : error
      );
    }
    setCurrentUser(null);
    setOrders([]);
    setVault([]);
    setGmailStock([]);
    setSupportTickets([]);
    pushToast({ title: "Đã đăng xuất tài khoản", variant: "info" });
    await refreshStore();
  }, [pushToast, refreshStore]);

  const cartCount = React.useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  );

  const cartSubtotal = React.useMemo(
    () => cart.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0),
    [cart]
  );

  return (
    <StoreContext.Provider
      value={{
        products,
        sharingPools,
        cart,
        wishlist,
        orders,
        vault,
        currentUser,
        dbLoading,
        refreshStore,
        cartOpen,
        setCartOpen,
        toasts,
        dismissToast,
        pushToast,
        addToCart,
        updateCartQuantity,
        removeFromCart,
        clearCart,
        cartCount,
        cartSubtotal,
        joinSharingPool,
        addSharingPool,
        deleteSharingPool,
        resetAllData,
        toggleWishlist,
        placeOrder,
        updateOrderStatus,
        requestWarranty,
        addProduct,
        updateProduct,
        updateProductStock,
        deleteProduct,
        gmailStock,
        importGmailStock,
        deleteGmailStockItem,
        addProductReview,
        supportTickets,
        createSupportTicket,
        appendTicketMessage,
        resolveSupportTicket,
        loginUser,
        registerUser,
        logoutUser,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = React.useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used within StoreProvider");
  return ctx;
}
