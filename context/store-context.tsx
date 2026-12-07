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
import {
  INITIAL_ACCOUNTS,
  INITIAL_SHARING_POOLS,
  INITIAL_ORDERS,
  INITIAL_VAULT,
} from "@/data/accounts";

const STORAGE_KEYS = {
  CART: "kt_cart_v1",
  WISHLIST: "kt_wishlist_v1",
  ORDERS: "kt_orders_v1",
  VAULT: "kt_credentials_v1",
  PRODUCTS: "kt_accounts_v1",
  POOLS: "kt_pools_v1",
  USER: "kt_user_v1",
  TICKETS: "kt_tickets_v1",
  GMAIL_STOCK: "kt_gmail_stock_v1",
};

interface StoreContextValue {
  products: DigitalProduct[];
  sharingPools: SharingPool[];
  cart: CartItem[];
  wishlist: string[];
  orders: Order[];
  vault: DeliveredCredential[];
  currentUser: StoreUser | null;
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
  addSharingPool: (pool: Omit<SharingPool, "id">) => void;
  deleteSharingPool: (poolId: string) => void;

  // Reset all data to empty
  resetAllData: () => void;

  // Wishlist
  toggleWishlist: (productId: string) => void;

  // Orders & Vault
  placeOrder: (
    payload: Omit<Order, "id" | "createdAt" | "status">
  ) => { order: Order; credentials: DeliveredCredential[] };
  updateOrderStatus: (orderId: string, status: OrderStatus) => void;
  requestWarranty: (credentialId: string) => void;

  // Admin inventory management
  addProduct: (
    product: Omit<
      DigitalProduct,
      "id" | "reviews" | "rating" | "reviewCount" | "soldCount"
    >
  ) => void;
  updateProduct: (productId: string, updated: Partial<DigitalProduct>) => void;
  updateProductStock: (productId: string, stock: number) => void;
  deleteProduct: (productId: string) => void;

  // Real Gmail Stock Pool (email|password)
  gmailStock: GmailStockItem[];
  importGmailStock: (rawLines: string) => number;
  deleteGmailStockItem: (id: string) => void;

  // Customer Reviews
  addProductReview: (
    productId: string,
    review: Omit<ProductReview, "id" | "date">
  ) => void;

  // AI -> Human Support Tickets
  supportTickets: SupportTicket[];
  createSupportTicket: (payload: {
    customerName: string;
    customerTelegram: string;
    orderCode?: string;
    reason: string;
    messages: SupportMessage[];
  }) => SupportTicket;
  appendTicketMessage: (
    ticketId: string,
    message: Omit<SupportMessage, "id" | "timestamp">
  ) => void;
  resolveSupportTicket: (ticketId: string) => void;

  // Auth
  loginUser: (
    email: string,
    fullName?: string,
    role?: "CUSTOMER" | "ADMIN"
  ) => void;
  logoutUser: () => void;
}

const StoreContext = React.createContext<StoreContextValue | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [products, setProducts] =
    React.useState<DigitalProduct[]>(INITIAL_ACCOUNTS);
  const [sharingPools, setSharingPools] = React.useState<SharingPool[]>(
    INITIAL_SHARING_POOLS
  );
  const [cart, setCart] = React.useState<CartItem[]>([]);
  const [wishlist, setWishlist] = React.useState<string[]>([]);
  const [orders, setOrders] = React.useState<Order[]>(INITIAL_ORDERS);
  const [vault, setVault] =
    React.useState<DeliveredCredential[]>(INITIAL_VAULT);
  const [currentUser, setCurrentUser] = React.useState<StoreUser | null>(null);
  const [cartOpen, setCartOpen] = React.useState(false);
  const [toasts, setToasts] = React.useState<ToastMessage[]>([]);
  const [supportTickets, setSupportTickets] = React.useState<SupportTicket[]>(
    []
  );
  const [gmailStock, setGmailStock] = React.useState<GmailStockItem[]>([]);
  const [hydrated, setHydrated] = React.useState(false);

  React.useEffect(() => {
    try {
      const savedCart = localStorage.getItem(STORAGE_KEYS.CART);
      if (savedCart) setCart(JSON.parse(savedCart));

      const savedWishlist = localStorage.getItem(STORAGE_KEYS.WISHLIST);
      if (savedWishlist) setWishlist(JSON.parse(savedWishlist));

      const savedOrders = localStorage.getItem(STORAGE_KEYS.ORDERS);
      if (savedOrders) setOrders(JSON.parse(savedOrders));

      const savedVault = localStorage.getItem(STORAGE_KEYS.VAULT);
      if (savedVault) setVault(JSON.parse(savedVault));

      const savedProducts = localStorage.getItem(STORAGE_KEYS.PRODUCTS);
      if (savedProducts) {
        const parsed = JSON.parse(savedProducts) as DigitalProduct[];
        if (Array.isArray(parsed)) setProducts(parsed);
      }

      const savedPools = localStorage.getItem(STORAGE_KEYS.POOLS);
      if (savedPools) {
        const parsed = JSON.parse(savedPools) as SharingPool[];
        if (Array.isArray(parsed)) setSharingPools(parsed);
      }

      const savedUser = localStorage.getItem(STORAGE_KEYS.USER);
      if (savedUser !== null) {
        setCurrentUser(savedUser === "null" ? null : JSON.parse(savedUser));
      }

      const savedTickets = localStorage.getItem(STORAGE_KEYS.TICKETS);
      if (savedTickets) setSupportTickets(JSON.parse(savedTickets));

      const savedGmailStock = localStorage.getItem(STORAGE_KEYS.GMAIL_STOCK);
      if (savedGmailStock) setGmailStock(JSON.parse(savedGmailStock));
    } catch {
      // ignore storage issues
    } finally {
      setHydrated(true);
    }
  }, []);

  React.useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_KEYS.CART, JSON.stringify(cart));
      localStorage.setItem(STORAGE_KEYS.WISHLIST, JSON.stringify(wishlist));
      localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(orders));
      localStorage.setItem(STORAGE_KEYS.VAULT, JSON.stringify(vault));
      localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(products));
      localStorage.setItem(STORAGE_KEYS.POOLS, JSON.stringify(sharingPools));
      localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(currentUser));
      localStorage.setItem(STORAGE_KEYS.TICKETS, JSON.stringify(supportTickets));
      localStorage.setItem(STORAGE_KEYS.GMAIL_STOCK, JSON.stringify(gmailStock));
    } catch {}
  }, [
    cart,
    wishlist,
    orders,
    vault,
    products,
    sharingPools,
    currentUser,
    supportTickets,
    gmailStock,
    hydrated,
  ]);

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
    (pool: Omit<SharingPool, "id">) => {
      const created: SharingPool = {
        ...pool,
        id: `pool-${Date.now()}`,
      };
      setSharingPools((prev) => [created, ...prev]);
      pushToast({
        title: "Đã tạo nhóm mua chung mới",
        description: created.planName,
        variant: "success",
      });
    },
    [pushToast]
  );

  const deleteSharingPool = React.useCallback(
    (poolId: string) => {
      setSharingPools((prev) => prev.filter((p) => p.id !== poolId));
      pushToast({ title: "Đã xóa nhóm mua chung", variant: "info" });
    },
    [pushToast]
  );

  const resetAllData = React.useCallback(() => {
    setCart([]);
    setWishlist([]);
    setOrders([]);
    setVault([]);
    setGmailStock([]);
    setSupportTickets([]);
    setSharingPools([]);
    setProducts(INITIAL_ACCOUNTS);
    try {
      Object.values(STORAGE_KEYS).forEach((k) => localStorage.removeItem(k));
    } catch {}
    pushToast({
      title: "Đã reset toàn bộ dữ liệu về mặc định sạch (0)",
      description: "Đơn hàng, tồn kho, đánh giá và ticket đã về 0.",
      variant: "info",
    });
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
          title: exists ? "Đã bỏ khỏi danh sách lưu" : "Đã lưu tài khoản yêu thích",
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
    (payload: Omit<Order, "id" | "createdAt" | "status">) => {
      const orderId = `ORD-KT-${Math.floor(100000 + Math.random() * 900000)}`;
      const now = new Date();
      const order: Order = {
        ...payload,
        id: orderId,
        createdAt: now.toISOString(),
        status: "DELIVERED",
      };

      // Pop real Gmail stock items for PRIVATE_ACCOUNT purchases
      const consumedStockIds: { stockId: string; orderId: string }[] = [];
      const availablePool = gmailStock.filter((g) => g.status === "AVAILABLE");
      let poolCursor = 0;

      // Instantly deliver digital credentials / activation entries into Vault
      const newCredentials: DeliveredCredential[] = payload.items.map(
        (item, idx) => {
          const prod = products.find((p) => p.id === item.productId);
          const expires = new Date(now);
          const monthsMatch = item.variantLabel.match(/(\d+)\s*Tháng/i);
          const yearsMatch = item.variantLabel.match(/(\d+)\s*Năm/i);
          const addMonths = yearsMatch
            ? Number(yearsMatch[1]) * 12
            : monthsMatch
            ? Number(monthsMatch[1])
            : 1;
          expires.setMonth(expires.getMonth() + addMonths);

          const resolvedPlanType =
            item.planType ?? prod?.accountType ?? "PRIVATE_ACCOUNT";
          const resolvedHasWarranty =
            item.hasWarranty !== undefined
              ? item.hasWarranty
              : prod?.hasWarranty !== false;
          const isOwnerUpgrade = resolvedPlanType === "UPGRADE_OWNER";
          const isShared = resolvedPlanType === "SHARED_SLOT";

          let assignedEmail = item.upgradeEmail || payload.deliveryEmail;
          let assignedPassword: string | undefined = undefined;
          let assignedNote = "";

          if (isOwnerUpgrade) {
            assignedNote = `Đã ghi nhận yêu cầu Add Family chính chủ cho ${assignedEmail}. Chủ shop sẽ gửi lời mời vào hộp thư trong 5 - 15 phút.`;
          } else if (isShared) {
            assignedNote =
              "Đã giữ slot nhóm mua chung. Lời mời kích hoạt sẽ được gửi vào email của bạn.";
          } else {
            // Pull a real Gmail from Admin Gmail Stock if available
            const stockItem = availablePool[poolCursor];
            if (stockItem) {
              poolCursor += 1;
              consumedStockIds.push({ stockId: stockItem.id, orderId });
              assignedEmail = stockItem.email;
              assignedPassword = stockItem.password;
              assignedNote =
                "Tài khoản Gmail cấp riêng đã xuất từ kho KT. Vui lòng đổi mật khẩu & bật 2FA ngay sau khi đăng nhập (gói không bảo hành).";
            } else {
              assignedEmail = "Đang chờ chủ shop xuất Gmail...";
              assignedPassword = undefined;
              assignedNote =
                "Kho Gmail xuất tự động tạm hết. Chủ shop sẽ giao tài khoản trực tiếp qua Telegram / Kho Tài Khoản trong 5 - 15 phút.";
            }
          }

          return {
            id: `vlt-${Date.now()}-${idx}`,
            orderId,
            productId: item.productId,
            productName: item.productName,
            brandCode: item.brandCode,
            accentHex: item.accentHex,
            variantLabel: item.variantLabel,
            accountType: resolvedPlanType,
            loginEmail: assignedEmail,
            loginPassword: assignedPassword,
            profilePin: isShared
              ? `Nhóm Family #01 • Slot 0${(idx % 4) + 1}`
              : undefined,
            activationNote: assignedNote,
            activatedAt: now.toISOString(),
            expiresAt: expires.toISOString(),
            hasWarranty: resolvedHasWarranty,
            status: "ACTIVE",
          };
        }
      );

      if (consumedStockIds.length > 0) {
        const consumedMap = new Map(
          consumedStockIds.map((c) => [c.stockId, c.orderId])
        );
        setGmailStock((prev) =>
          prev.map((item) =>
            consumedMap.has(item.id)
              ? {
                  ...item,
                  status: "SOLD",
                  soldToOrderId: consumedMap.get(item.id),
                  soldAt: now.toISOString(),
                }
              : item
          )
        );
      }

      // Increment filledSlots for any sharingPool items in cart
      const joinedPoolIds = cart
        .map((c) => c.sharingPoolId)
        .filter((id): id is string => Boolean(id));
      if (joinedPoolIds.length > 0) {
        setSharingPools((prev) =>
          prev.map((pool) =>
            joinedPoolIds.includes(pool.id)
              ? {
                  ...pool,
                  filledSlots: Math.min(pool.totalSlots, pool.filledSlots + 1),
                }
              : pool
          )
        );
      }

      // Deduct wallet if paid with WALLET_KT
      if (payload.paymentMethod === "WALLET_KT") {
        setCurrentUser((prev) =>
          prev
            ? {
                ...prev,
                walletBalance: Math.max(0, prev.walletBalance - payload.total),
              }
            : prev
        );
      }

      setOrders((prev) => [order, ...prev]);
      setVault((prev) => [...newCredentials, ...prev]);
      // Update real soldCount & stock for purchased items
      setProducts((prev) =>
        prev.map((prod) => {
          const qtyBought = payload.items
            .filter((it) => it.productId === prod.id)
            .reduce((s, it) => s + it.quantity, 0);
          if (qtyBought <= 0) return prod;
          return {
            ...prod,
            soldCount: prod.soldCount + qtyBought,
            stock: Math.max(0, prod.stock - qtyBought),
          };
        })
      );
      setCart([]);

      pushToast({
        title: "Thanh toán & Giao tài khoản thành công!",
        description: `Đơn ${orderId} đã kích hoạt trong Kho Tài Khoản của bạn.`,
        variant: "success",
      });

      return { order, credentials: newCredentials };
    },
    [products, cart, gmailStock, pushToast]
  );

  const updateOrderStatus = React.useCallback(
    (orderId: string, status: OrderStatus) => {
      setOrders((prev) =>
        prev.map((ord) => (ord.id === orderId ? { ...ord, status } : ord))
      );
      pushToast({
        title: "Đã cập nhật trạng thái đơn",
        description: `${orderId} -> ${status}`,
        variant: "info",
      });
    },
    [pushToast]
  );

  const requestWarranty = React.useCallback(
    (credentialId: string) => {
      setVault((prev) =>
        prev.map((item) =>
          item.id === credentialId
            ? { ...item, status: "WARRANTY_REQUESTED" }
            : item
        )
      );
      pushToast({
        title: "Đã gửi yêu cầu bảo hành 1 đổi 1",
        description: "Kỹ thuật viên sẽ cấp tài khoản thay thế trong 5 - 10 phút.",
        variant: "info",
      });
    },
    [pushToast]
  );

  const addProduct = React.useCallback(
    (
      newProduct: Omit<
        DigitalProduct,
        "id" | "reviews" | "rating" | "reviewCount" | "soldCount"
      >
    ) => {
      const created: DigitalProduct = {
        ...newProduct,
        id: `acc-${Date.now()}`,
        rating: 0,
        reviewCount: 0,
        soldCount: 0,
        reviews: [],
      };
      setProducts((prev) => [created, ...prev]);
      pushToast({
        title: "Đã thêm gói tài khoản mới",
        description: created.name,
        variant: "success",
      });
    },
    [pushToast]
  );

  const updateProductStock = React.useCallback(
    (productId: string, stock: number) => {
      setProducts((prev) =>
        prev.map((p) =>
          p.id === productId ? { ...p, stock: Math.max(0, stock) } : p
        )
      );
    },
    []
  );

  const updateProduct = React.useCallback(
    (productId: string, updated: Partial<DigitalProduct>) => {
      setProducts((prev) =>
        prev.map((p) => {
          if (p.id !== productId) return p;
          const merged = { ...p, ...updated };
          if (merged.variants && merged.variants.length > 0) {
            merged.price = Math.min(...merged.variants.map((v) => v.price));
          }
          return merged;
        })
      );
      pushToast({
        title: "Đã cập nhật thông tin & bảng giá gói",
        variant: "success",
      });
    },
    [pushToast]
  );

  const importGmailStock = React.useCallback(
    (rawLines: string) => {
      const now = new Date().toISOString();
      const lines = rawLines
        .split(/\r?\n/)
        .map((l) => l.trim())
        .filter(Boolean);

      const parsed: GmailStockItem[] = [];
      lines.forEach((line, idx) => {
        const parts = line.split(/[|:\t,;]+/).map((s) => s.trim());
        if (parts.length >= 2 && parts[0].includes("@")) {
          parsed.push({
            id: `gml-${Date.now()}-${idx}-${Math.random()
              .toString(36)
              .slice(2, 5)}`,
            email: parts[0],
            password: parts[1],
            note: parts.slice(2).join(" ") || undefined,
            status: "AVAILABLE",
            addedAt: now,
          });
        }
      });

      if (parsed.length === 0) {
        pushToast({
          title: "Không nhận diện được dòng Gmail hợp lệ",
          description: "Dùng định dạng: email@gmail.com|matkhau (mỗi dòng 1 tài khoản).",
          variant: "error",
        });
        return 0;
      }

      setGmailStock((prev) => [...parsed, ...prev]);
      setProducts((prev) =>
        prev.map((p) =>
          p.id === "acc-gemini-pro"
            ? { ...p, stock: p.stock + parsed.length }
            : p
        )
      );
      pushToast({
        title: `Đã nhập ${parsed.length} tài khoản Gmail vào kho`,
        description: "Đã tự động cộng tồn kho và sẵn sàng xuất khi có khách mua.",
        variant: "success",
      });
      return parsed.length;
    },
    [pushToast]
  );

  const deleteGmailStockItem = React.useCallback(
    (id: string) => {
      setGmailStock((prev) => prev.filter((item) => item.id !== id));
      pushToast({ title: "Đã xóa tài khoản khỏi kho", variant: "info" });
    },
    [pushToast]
  );

  const addProductReview = React.useCallback(
    (productId: string, review: Omit<ProductReview, "id" | "date">) => {
      const today = new Date().toISOString().slice(0, 10);
      const created: ProductReview = {
        ...review,
        id: `rv-${Date.now()}`,
        date: today,
      };
      setProducts((prev) =>
        prev.map((p) => {
          if (p.id !== productId) return p;
          const nextReviews = [created, ...p.reviews];
          const avg =
            nextReviews.reduce((s, r) => s + r.rating, 0) / nextReviews.length;
          return {
            ...p,
            reviews: nextReviews,
            reviewCount: nextReviews.length,
            rating: Number(avg.toFixed(1)),
          };
        })
      );
      pushToast({
        title: "Cảm ơn bạn đã gửi đánh giá!",
        variant: "success",
      });
    },
    [pushToast]
  );

  const deleteProduct = React.useCallback(
    (productId: string) => {
      setProducts((prev) => prev.filter((p) => p.id !== productId));
      pushToast({ title: "Đã xóa gói tài khoản", variant: "info" });
    },
    [pushToast]
  );

  const createSupportTicket = React.useCallback(
    (payload: {
      customerName: string;
      customerTelegram: string;
      orderCode?: string;
      reason: string;
      messages: SupportMessage[];
    }) => {
      const now = new Date().toISOString();
      const ticketId = `CSKH-${Math.floor(100000 + Math.random() * 900000)}`;
      const staffWelcome: SupportMessage = {
        id: `msg-staff-${Date.now()}`,
        sender: "STAFF",
        senderName: "CSKH KT",
        text: `Chào ${payload.customerName}, mình đã tiếp nhận phiên hỗ trợ ${ticketId} kèm toàn bộ lịch sử chat từ AI. Mình đang kiểm tra yêu cầu của bạn và sẽ phản hồi ngay tại đây (hoặc qua Telegram ${payload.customerTelegram}).`,
        timestamp: now,
      };
      const ticket: SupportTicket = {
        id: ticketId,
        createdAt: now,
        customerName: payload.customerName,
        customerTelegram: payload.customerTelegram,
        orderCode: payload.orderCode,
        reason: payload.reason,
        status: "IN_PROGRESS",
        messages: [...payload.messages, staffWelcome],
      };
      setSupportTickets((prev) => [ticket, ...prev]);
      pushToast({
        title: `Đã chuyển nhân viên CSKH (${ticketId})`,
        description: "Nhân viên hỗ trợ đã tiếp nhận lịch sử chat của bạn.",
        variant: "success",
      });
      return ticket;
    },
    [pushToast]
  );

  const appendTicketMessage = React.useCallback(
    (ticketId: string, message: Omit<SupportMessage, "id" | "timestamp">) => {
      const full: SupportMessage = {
        ...message,
        id: `msg-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        timestamp: new Date().toISOString(),
      };
      setSupportTickets((prev) =>
        prev.map((t) =>
          t.id === ticketId
            ? {
                ...t,
                status:
                  message.sender === "STAFF" && t.status === "WAITING_STAFF"
                    ? "IN_PROGRESS"
                    : t.status,
                messages: [...t.messages, full],
              }
            : t
        )
      );
    },
    []
  );

  const resolveSupportTicket = React.useCallback(
    (ticketId: string) => {
      setSupportTickets((prev) =>
        prev.map((t) =>
          t.id === ticketId ? { ...t, status: "RESOLVED" } : t
        )
      );
      pushToast({
        title: `Đã đóng phiên hỗ trợ ${ticketId}`,
        variant: "info",
      });
    },
    [pushToast]
  );

  const loginUser = React.useCallback(
    (email: string, fullName?: string, role: "CUSTOMER" | "ADMIN" = "ADMIN") => {
      const name = fullName?.trim() || email.split("@")[0] || "Thành viên KT";
      const initials = name
        .split(" ")
        .filter(Boolean)
        .slice(-2)
        .map((w) => w[0]?.toUpperCase())
        .join("");
      setCurrentUser({
        id: `usr-${Date.now()}`,
        fullName: name,
        email,
        telegramHandle: `@${email.split("@")[0] || "member_kt"}`,
        role,
        avatarInitials: initials || "KT",
        memberTier: role === "ADMIN" ? "ADMIN" : "VIP",
        walletBalance: 0,
      });
      pushToast({
        title: "Đăng nhập thành công",
        description: `Chào mừng ${name} quay lại KT.`,
        variant: "success",
      });
    },
    [pushToast]
  );

  const logoutUser = React.useCallback(() => {
    setCurrentUser(null);
    pushToast({ title: "Đã đăng xuất tài khoản", variant: "info" });
  }, [pushToast]);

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
