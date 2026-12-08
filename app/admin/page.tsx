"use client";

import * as React from "react";
import Link from "next/link";
import {
  TrendingUp,
  KeyRound,
  ShoppingBag,
  Plus,
  Trash2,
  ShieldCheck,
  Headset,
  Send,
  CheckCircle2,
  Pencil,
  Mail,
  Eye,
  EyeOff,
  Upload,
  RotateCcw,
} from "lucide-react";
import { useStore } from "@/context/store-context";
import {
  cn,
  formatCurrency,
  formatDate,
  getAccountTypeLabel,
  getCategoryLabel,
  getOrderStatusBadge,
} from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { ServiceArtwork } from "@/components/store/service-artwork";
import type {
  AccountCategory,
  AccountPlanType,
  DigitalProduct,
  DurationVariant,
  OrderStatus,
} from "@/types/store";
import styles from "./page.module.css";

export default function AdminDashboardPage() {
  const {
    currentUser,
    dbLoading,
    products,
    orders,
    gmailStock,
    supportTickets,
    addProduct,
    updateProduct,
    updateProductStock,
    deleteProduct,
    importGmailStock,
    deleteGmailStockItem,
    updateOrderStatus,
    appendTicketMessage,
    resolveSupportTicket,
    resetAllData,
  } = useStore();

  const [activeTab, setActiveTab] = React.useState<
    "ACCOUNTS" | "GMAIL_STOCK" | "ORDERS" | "CSKH"
  >("ACCOUNTS");
  const [addModalOpen, setAddModalOpen] = React.useState(false);
  const [editingProduct, setEditingProduct] =
    React.useState<DigitalProduct | null>(null);
  const [editName, setEditName] = React.useState("");
  const [editShortDesc, setEditShortDesc] = React.useState("");
  const [editImage, setEditImage] = React.useState("");
  const [editStock, setEditStock] = React.useState("0");
  const [editVariants, setEditVariants] = React.useState<DurationVariant[]>([]);

  const [bulkGmailInput, setBulkGmailInput] = React.useState("");
  const [revealedStockIds, setRevealedStockIds] = React.useState<string[]>([]);
  const [replyDrafts, setReplyDrafts] = React.useState<Record<string, string>>(
    {}
  );

  // Add digital account form
  const [name, setName] = React.useState("");
  const [provider, setProvider] = React.useState("Google AI");
  const [brandCode, setBrandCode] = React.useState("PRO");
  const [category, setCategory] = React.useState<AccountCategory>("AI_TOOLS");
  const [accountType, setAccountType] =
    React.useState<AccountPlanType>("UPGRADE_OWNER");
  const [price, setPrice] = React.useState("29000");
  const [stock, setStock] = React.useState("20");
  const [shortDesc, setShortDesc] = React.useState("");

  const totalRevenue = orders
    .filter((o) => o.status !== "CANCELLED")
    .reduce((sum, o) => sum + o.total, 0);
  const availableGmails = gmailStock.filter((g) => g.status === "AVAILABLE");

  function openEditModal(product: DigitalProduct) {
    setEditingProduct(product);
    setEditName(product.name);
    setEditShortDesc(product.shortDesc);
    setEditImage(product.image ?? "");
    setEditStock(String(product.stock));
    setEditVariants(product.variants.map((v) => ({ ...v })));
  }

  function handleSaveEdit(e: React.FormEvent) {
    e.preventDefault();
    if (!editingProduct || !editName.trim()) return;
    updateProduct(editingProduct.id, {
      name: editName.trim(),
      shortDesc: editShortDesc.trim(),
      image: editImage.trim() || undefined,
      stock: Math.max(0, Number(editStock) || 0),
      variants: editVariants,
    });
    setEditingProduct(null);
  }

  function handleCreateAccount(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    const numericPrice = Math.max(1000, Number(price) || 0);
    const numericStock = Math.max(0, Number(stock) || 0);

    const accentByCat: Record<AccountCategory, string> = {
      AI_TOOLS: "#00d4ff",
      ENTERTAINMENT: "#f43f5e",
      DESIGN_WORK: "#38bdf8",
      DEV_CLOUD: "#a78bfa",
      SECURITY_VPN: "#6366f1",
      EDUCATION: "#22c55e",
    };

    const isNoWarranty = accountType === "PRIVATE_ACCOUNT";

    addProduct({
      slug: name.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
      name: name.trim(),
      provider: provider.trim() || "KT Select",
      brandCode: (brandCode.trim() || "PRO").toUpperCase().slice(0, 4),
      accentHex: accentByCat[category],
      category,
      categoryLabel: getCategoryLabel(category),
      accountType,
      deliveryMode:
        accountType === "UPGRADE_OWNER" ? "MANUAL_15M" : "AUTO_30S",
      price: numericPrice,
      originalPrice: Math.round(numericPrice * 3),
      stock: numericStock,
      badge: "MỚI MỞ BÁN",
      isFeatured: true,
      isFlashSale: false,
      requiresUpgradeEmail: accountType === "UPGRADE_OWNER",
      shortDesc:
        shortDesc.trim() ||
        "Tài khoản bản quyền chính hãng, hỗ trợ kỳ hạn 1 / 3 / 6 / 12 tháng.",
      description:
        shortDesc.trim() ||
        "Gói tài khoản số bản quyền tại KT với các kỳ hạn linh hoạt.",
      highlightPerks: [
        isNoWarranty ? "Không bảo hành" : "Có bảo hành",
        "1 / 3 / 6 / 12 Tháng",
      ],
      features: [
        "Kích hoạt nhanh trong 30 giây – 15 phút sau thanh toán",
        isNoWarranty
          ? "Bao đăng nhập thành công lần đầu (không bảo hành)"
          : "Có bảo hành 1 đổi 1 suốt thời gian sử dụng gói",
        "Hỗ trợ kỹ thuật trực tiếp qua Telegram 24/7",
      ],
      warrantyNote: isNoWarranty
        ? "Gói Cấp Gmail riêng không áp dụng bảo hành (chỉ bao đăng nhập lần đầu)."
        : "Có bảo hành trọn thời gian gói, lỗi đổi mới ngay.",
      hasWarranty: !isNoWarranty,
      rules: ["Không tự ý thay đổi thông tin thanh toán của tài khoản."],
      variants: [
        {
          id: `v-${Date.now()}-1m`,
          label: "1 Tháng",
          durationLabel: "1 Tháng",
          months: 1,
          price: numericPrice,
          planType: accountType,
          hasWarranty: !isNoWarranty,
        },
        {
          id: `v-${Date.now()}-3m`,
          label: "3 Tháng",
          durationLabel: "3 Tháng",
          months: 3,
          price: Math.round(numericPrice * 2.7),
          saveBadge: "-10%",
          planType: accountType,
          hasWarranty: !isNoWarranty,
        },
        {
          id: `v-${Date.now()}-6m`,
          label: "6 Tháng",
          durationLabel: "6 Tháng",
          months: 6,
          price: Math.round(numericPrice * 5),
          saveBadge: "-16%",
          planType: accountType,
          hasWarranty: !isNoWarranty,
        },
        {
          id: `v-${Date.now()}-12m`,
          label: "12 Tháng",
          durationLabel: "12 Tháng",
          months: 12,
          price: Math.round(numericPrice * 9),
          saveBadge: "BEST",
          planType: accountType,
          hasWarranty: !isNoWarranty,
        },
      ],
      tags: [category.toLowerCase(), provider.toLowerCase()],
    });

    setName("");
    setShortDesc("");
    setAddModalOpen(false);
  }

  async function handleImportGmails(e: React.FormEvent) {
    e.preventDefault();
    const added = await importGmailStock(bulkGmailInput);
    if (added > 0) setBulkGmailInput("");
  }

  if (dbLoading) {
    return (
      <div className={styles.loadingState}>Đang tải dữ liệu quản trị...</div>
    );
  }

  if (currentUser?.role !== "ADMIN") {
    return (
      <div className={styles.unauthorizedState}>
        <div className={styles.unauthorizedIconBadge}>
          <ShieldCheck className={styles.unauthorizedIcon} />
        </div>
        <h1 className={styles.unauthorizedTitle}>
          Bạn không có quyền truy cập trang quản trị
        </h1>
        <p className={styles.unauthorizedSubtitle}>
          Trang này chỉ dành cho tài khoản Admin. Vui lòng đăng nhập bằng tài khoản quản trị.
        </p>
        <Link href="/login">
          <Button variant="primary">Đăng nhập</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className={styles.pageShell}>
      <div className={styles.pageContainer}>
        {/* Header */}
        <div className={styles.pageHeader}>
          <div className={styles.headerTitleGroup}>
            <div className={styles.portalEyebrow}>
              <ShieldCheck className={styles.iconMd} />
              KT ADMIN PORTAL
            </div>
            <h1 className={styles.pageTitle}>
              Quản trị gói tài khoản, kho Gmail & CSKH
            </h1>
          </div>

          <div className={styles.headerActions}>
            <Button
              variant="outline"
              size="md"
              onClick={() => {
                if (
                  window.confirm(
                    "Xóa sạch tồn kho, đơn hàng, kho Gmail, đánh giá và ticket CSKH về trống (0)?"
                  )
                ) {
                  resetAllData();
                }
              }}
              leftIcon={<RotateCcw className={styles.iconMd} />}
            >
              Reset về trống (0)
            </Button>
            <Button
              variant="primary"
              size="md"
              onClick={() => setAddModalOpen(true)}
              leftIcon={<Plus className={styles.iconMd} />}
            >
              Thêm gói tài khoản mới
            </Button>
          </div>
        </div>

        {/* 4 KPI Cards */}
        <div className={styles.kpiGrid}>
          {[
            {
              label: "Doanh thu ghi nhận",
              value: formatCurrency(totalRevenue),
              sub: `${orders.length} đơn hàng thực tế`,
              icon: TrendingUp,
            },
            {
              label: "Kho Gmail cấp sẵn",
              value: `${availableGmails.length} nick`,
              sub: `${gmailStock.length - availableGmails.length} đã tự động giao`,
              icon: Mail,
            },
            {
              label: "Gói đang mở bán",
              value: `${products.length} sản phẩm`,
              sub: "Sửa giá & kỳ hạn trực tiếp",
              icon: KeyRound,
            },
            {
              label: "Ticket CSKH từ AI",
              value: `${supportTickets.length} phiên`,
              sub: `${
                supportTickets.filter((t) => t.status !== "RESOLVED").length
              } đang chờ phản hồi`,
              icon: Headset,
            },
          ].map((kpi) => (
            <div key={kpi.label} className={styles.kpiCard}>
              <div className={styles.kpiHeader}>
                <span className={styles.kpiLabel}>{kpi.label}</span>
                <div className={styles.kpiIconBox}>
                  <kpi.icon className={styles.iconLg} />
                </div>
              </div>
              <p className={styles.kpiValue}>{kpi.value}</p>
              <p className={styles.kpiSub}>{kpi.sub}</p>
            </div>
          ))}
        </div>

        {/* Tabs */}
        <div className={styles.tabBar}>
          <button
            type="button"
            onClick={() => setActiveTab("ACCOUNTS")}
            className={cn(
              styles.tabButton,
              activeTab === "ACCOUNTS"
                ? styles.tabButtonActive
                : styles.tabButtonIdle
            )}
          >
            Gói tài khoản ({products.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("GMAIL_STOCK")}
            className={cn(
              styles.tabButton,
              activeTab === "GMAIL_STOCK"
                ? styles.tabButtonActive
                : styles.tabButtonIdle
            )}
          >
            <Mail className={styles.iconMd} />
            <span>Kho Gmail cấp sẵn ({availableGmails.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("ORDERS")}
            className={cn(
              styles.tabButton,
              activeTab === "ORDERS"
                ? styles.tabButtonActive
                : styles.tabButtonIdle
            )}
          >
            <ShoppingBag className={styles.iconMd} />
            <span>Đơn hàng ({orders.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("CSKH")}
            className={cn(
              styles.tabButton,
              activeTab === "CSKH"
                ? styles.tabButtonSupportActive
                : styles.tabButtonIdle
            )}
          >
            <Headset className={styles.iconMd} />
            <span>CSKH từ AI ({supportTickets.length})</span>
          </button>
        </div>

        {/* TAB 1: PRODUCTS */}
        {activeTab === "ACCOUNTS" && (
          <div className={styles.tableCard}>
            <table className={styles.dataTable}>
              <thead>
                <tr className={styles.tableHeadRow}>
                  <th className={styles.tableHeaderEdge}>Gói tài khoản</th>
                  <th className={styles.tableHeaderCell}>Hình thức</th>
                  <th className={styles.tableHeaderCell}>Giá từ</th>
                  <th className={styles.tableHeaderCell}>Số slot tồn</th>
                  <th className={styles.tableHeaderRight}>Thao tác</th>
                </tr>
              </thead>
              <tbody className={styles.tableBody}>
                {products.map((p) => {
                  const planMeta = getAccountTypeLabel(p.accountType);
                  return (
                    <tr key={p.id} className={styles.tableRow}>
                      <td className={styles.tableCellEdge}>
                        <div className={styles.productCellInner}>
                          <ServiceArtwork
                            brandCode={p.brandCode}
                            provider={p.provider}
                            accentHex={p.accentHex}
                            category={p.category}
                            size="sm"
                          />
                          <div>
                            <p className={styles.productName}>{p.name}</p>
                            <p className={styles.productSubMeta}>
                              {p.variants.length} mức giá kỳ hạn • Đã bán{" "}
                              {p.soldCount}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className={styles.tableCell}>
                        <Badge variant={planMeta.variant} size="sm">
                          {p.variants.length > 4
                            ? "Add Family & Cấp Mail"
                            : planMeta.shortLabel}
                        </Badge>
                      </td>
                      <td className={styles.priceCell}>
                        {formatCurrency(p.price)}
                      </td>
                      <td className={styles.tableCell}>
                        <div className={styles.stockStepper}>
                          <button
                            type="button"
                            onClick={() => updateProductStock(p.id, p.stock - 1)}
                            className={styles.stockButton}
                          >
                            -
                          </button>
                          <span className={styles.stockCount}>{p.stock}</span>
                          <button
                            type="button"
                            onClick={() => updateProductStock(p.id, p.stock + 1)}
                            className={styles.stockButton}
                          >
                            +
                          </button>
                        </div>
                      </td>
                      <td className={styles.tableCellRight}>
                        <div className={styles.rowActionGroup}>
                          <button
                            type="button"
                            onClick={() => openEditModal(p)}
                            className={styles.editPriceButton}
                            title="Sửa thông tin & bảng giá"
                          >
                            <Pencil className={styles.iconSm} />
                            <span>Sửa giá</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteProduct(p.id)}
                            className={styles.dangerIconButton}
                            title="Xóa gói"
                          >
                            <Trash2 className={styles.iconMd} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* TAB 2: BULK GMAIL STOCK POOL (email|password) */}
        {activeTab === "GMAIL_STOCK" && (
          <div className={styles.gmailGrid}>
            {/* Import Box */}
            <form onSubmit={handleImportGmails} className={styles.importCard}>
              <div className={styles.importHeader}>
                <h2 className={styles.importTitle}>
                  <Upload className={styles.brandAccentIcon} />
                  Nhập danh sách Gmail cấp riêng
                </h2>
                <p className={styles.importHelp}>
                  Dán mỗi dòng 1 tài khoản theo định dạng{" "}
                  <code className={styles.inlineCode}>
                    email@gmail.com|matkhau
                  </code>
                  . Khi khách mua gói <strong>Tài khoản mail cấp riêng</strong>, hệ thống tự động lấy 1 dòng sẵn kho để giao ngay.
                </p>
              </div>

              <textarea
                rows={7}
                value={bulkGmailInput}
                onChange={(e) => setBulkGmailInput(e.target.value)}
                placeholder={
                  "gemini.acc01@gmail.com|MatKhau@123\ngemini.acc02@gmail.com|MatKhau@456"
                }
                className={styles.bulkTextarea}
              />

              <Button
                type="submit"
                variant="primary"
                size="md"
                className={styles.fullWidthButton}
                leftIcon={<Plus className={styles.iconMd} />}
              >
                Nhập vào kho Gmail tự động
              </Button>
            </form>

            {/* Stock List */}
            <div className={styles.stockListCard}>
              <div className={styles.stockListHeader}>
                <h3 className={styles.stockListTitle}>
                  Danh sách Gmail trong kho ({gmailStock.length})
                </h3>
                <Badge variant="success" size="sm">
                  Sẵn sàng giao: {availableGmails.length}
                </Badge>
              </div>

              {gmailStock.length === 0 ? (
                <div className={styles.stockEmptyState}>
                  <p className={styles.stockEmptyTitle}>
                    Kho Gmail cấp riêng đang trống
                  </p>
                  <p>
                    Dán danh sách `email|password` ở khung bên trái để hệ thống tự động xuất tài khoản thật cho khách.
                  </p>
                </div>
              ) : (
                <div className={styles.stockListScroll}>
                  {gmailStock.map((item) => {
                    const isShown = revealedStockIds.includes(item.id);
                    return (
                      <div key={item.id} className={styles.stockItemRow}>
                        <div className={styles.stockItemMeta}>
                          <div className={styles.stockItemTop}>
                            <span className={styles.stockEmail}>
                              {item.email}
                            </span>
                            <Badge
                              variant={
                                item.status === "AVAILABLE"
                                  ? "success"
                                  : "neutral"
                              }
                              size="sm"
                            >
                              {item.status === "AVAILABLE"
                                ? "Sẵn kho"
                                : `Đã giao (${item.soldToOrderId})`}
                            </Badge>
                          </div>
                          <p className={styles.stockPasswordLine}>
                            Pass:{" "}
                            <span className={styles.stockPasswordValue}>
                              {isShown ? item.password : "••••••••••"}
                            </span>
                          </p>
                        </div>

                        <div className={styles.stockItemActions}>
                          <button
                            type="button"
                            onClick={() =>
                              setRevealedStockIds((prev) =>
                                prev.includes(item.id)
                                  ? prev.filter((x) => x !== item.id)
                                  : [...prev, item.id]
                              )
                            }
                            className={styles.revealIconButton}
                            title="Hiện/Ẩn mật khẩu"
                          >
                            {isShown ? (
                              <EyeOff className={styles.iconMd} />
                            ) : (
                              <Eye className={styles.iconMd} />
                            )}
                          </button>
                          {item.status === "AVAILABLE" && (
                            <button
                              type="button"
                              onClick={() => deleteGmailStockItem(item.id)}
                              className={styles.dangerIconButton}
                              title="Xóa khỏi kho"
                            >
                              <Trash2 className={styles.iconMd} />
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 3: ORDERS */}
        {activeTab === "ORDERS" && (
          <div className={styles.tableCard}>
            <table className={styles.dataTable}>
              <thead>
                <tr className={styles.tableHeadRow}>
                  <th className={styles.tableHeaderEdge}>Mã đơn</th>
                  <th className={styles.tableHeaderCell}>
                    Email nhận / Telegram
                  </th>
                  <th className={styles.tableHeaderCell}>Thời gian</th>
                  <th className={styles.tableHeaderCell}>Tổng tiền</th>
                  <th className={styles.tableHeaderCell}>Trạng thái</th>
                  <th className={styles.tableHeaderRight}>Cập nhật</th>
                </tr>
              </thead>
              <tbody className={styles.tableBody}>
                {orders.length === 0 ? (
                  <tr>
                    <td colSpan={6} className={styles.tableEmptyCell}>
                      Chưa có đơn hàng nào. Đơn phát sinh khi khách đặt mua sẽ tự động hiện tại đây.
                    </td>
                  </tr>
                ) : (
                  orders.map((ord) => {
                    const st = getOrderStatusBadge(ord.status);
                    return (
                      <tr key={ord.id} className={styles.tableRow}>
                        <td className={styles.orderCodeCell}>{ord.id}</td>
                        <td className={styles.tableCell}>
                          <p className={styles.orderEmailText}>
                            {ord.deliveryEmail}
                          </p>
                          <p className={styles.orderTelegramText}>
                            Telegram: {ord.contactTelegram}
                          </p>
                        </td>
                        <td className={styles.orderDateCell}>
                          {formatDate(ord.createdAt, "datetime")}
                        </td>
                        <td className={styles.orderTotalCell}>
                          {formatCurrency(ord.total)}
                        </td>
                        <td className={styles.tableCell}>
                          <Badge variant={st.variant} size="sm" dot>
                            {st.label}
                          </Badge>
                        </td>
                        <td className={styles.tableCellRight}>
                          <select
                            value={ord.status}
                            onChange={(e) =>
                              updateOrderStatus(
                                ord.id,
                                e.target.value as OrderStatus
                              )
                            }
                            className={styles.statusSelect}
                          >
                            <option value="PENDING">Chờ thanh toán</option>
                            <option value="PROCESSING">Đang kích hoạt</option>
                            <option value="DELIVERED">Đã giao tài khoản</option>
                            <option value="WARRANTY">Đang bảo hành 1-1</option>
                            <option value="CANCELLED">Đã hủy</option>
                          </select>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        )}

        {/* TAB 4: CSKH FROM AI */}
        {activeTab === "CSKH" && (
          <div className={styles.ticketList}>
            {supportTickets.length === 0 ? (
              <div className={styles.ticketEmptyCard}>
                <Headset className={styles.ticketEmptyIcon} />
                <p className={styles.ticketEmptyTitle}>
                  Chưa có phiên chat nào được AI chuyển sang nhân viên
                </p>
                <p className={styles.ticketEmptySubtitle}>
                  Khi khách hàng bấm &ldquo;Gặp nhân viên&rdquo; hoặc AI không tự xử lý được trong góc chat, toàn bộ hội thoại sẽ xuất hiện ngay tại đây.
                </p>
              </div>
            ) : (
              supportTickets.map((ticket) => {
                const draft = replyDrafts[ticket.id] ?? "";
                return (
                  <div key={ticket.id} className={styles.ticketCard}>
                    <div className={styles.ticketHeader}>
                      <div className={styles.ticketIdentity}>
                        <div className={styles.ticketMetaRow}>
                          <span className={styles.ticketId}>{ticket.id}</span>
                          <span className={styles.ticketCustomerName}>
                            {ticket.customerName}
                          </span>
                          <span className={styles.ticketCustomerTelegram}>
                            Telegram: {ticket.customerTelegram}
                          </span>
                          {ticket.orderCode && (
                            <Badge variant="brand" size="sm">
                              Đơn {ticket.orderCode}
                            </Badge>
                          )}
                        </div>
                        <p className={styles.ticketReason}>
                          Lý do AI chuyển: {ticket.reason}
                        </p>
                      </div>

                      <div className={styles.ticketStatusGroup}>
                        <Badge
                          variant={
                            ticket.status === "RESOLVED" ? "neutral" : "success"
                          }
                          size="sm"
                          dot
                        >
                          {ticket.status === "RESOLVED"
                            ? "Đã hoàn tất"
                            : "Đang hỗ trợ"}
                        </Badge>
                        {ticket.status !== "RESOLVED" && (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => resolveSupportTicket(ticket.id)}
                            leftIcon={<CheckCircle2 className={styles.iconSm} />}
                          >
                            Đóng ticket
                          </Button>
                        )}
                      </div>
                    </div>

                    <div className={styles.ticketMessages}>
                      {ticket.messages.map((m) => (
                        <div key={m.id} className={styles.ticketMessageLine}>
                          <span
                            className={cn(
                              styles.senderLabel,
                              m.sender === "USER"
                                ? styles.senderUser
                                : m.sender === "STAFF"
                                ? styles.senderStaff
                                : m.sender === "AI"
                                ? styles.senderAi
                                : styles.senderSystem
                            )}
                          >
                            [{m.senderName}]:
                          </span>
                          <span className={styles.ticketMessageText}>
                            {m.text.replace(/\*\*/g, "")}
                          </span>
                        </div>
                      ))}
                    </div>

                    {ticket.status !== "RESOLVED" && (
                      <form
                        onSubmit={(e) => {
                          e.preventDefault();
                          if (!draft.trim()) return;
                          appendTicketMessage(ticket.id, {
                            sender: "STAFF",
                            senderName: "Nhân viên CSKH",
                            text: draft.trim(),
                          });
                          setReplyDrafts((prev) => ({
                            ...prev,
                            [ticket.id]: "",
                          }));
                        }}
                        className={styles.replyForm}
                      >
                        <input
                          type="text"
                          value={draft}
                          onChange={(e) =>
                            setReplyDrafts((prev) => ({
                              ...prev,
                              [ticket.id]: e.target.value,
                            }))
                          }
                          placeholder="Nhập phản hồi của nhân viên CSKH..."
                          className={styles.replyInput}
                        />
                        <Button
                          type="submit"
                          variant="primary"
                          size="sm"
                          className={styles.replySubmitButton}
                          rightIcon={<Send className={styles.iconSm} />}
                        >
                          Gửi khách
                        </Button>
                      </form>
                    )}
                  </div>
                );
              })
            )}
          </div>
        )}
      </div>

      {/* Edit Product & Pricing Modal */}
      <Modal
        isOpen={Boolean(editingProduct)}
        onClose={() => setEditingProduct(null)}
        title="Sửa thông tin & Bảng giá gói"
        description="Thay đổi sẽ cập nhật ngay lập tức trên Trang chủ, Kho tài khoản và Popup mua hàng."
        size="lg"
      >
        <form onSubmit={handleSaveEdit} className={styles.modalForm}>
          <Input
            label="Tên gói sản phẩm"
            required
            value={editName}
            onChange={(e) => setEditName(e.target.value)}
          />
          <div className={styles.modalTwoCol}>
            <Input
              label="Đường dẫn ảnh (VD: /images/gemini-pro-family.svg)"
              value={editImage}
              onChange={(e) => setEditImage(e.target.value)}
            />
            <Input
              label="Số lượng tồn kho"
              type="number"
              value={editStock}
              onChange={(e) => setEditStock(e.target.value)}
            />
          </div>
          <Input
            label="Mô tả ngắn"
            value={editShortDesc}
            onChange={(e) => setEditShortDesc(e.target.value)}
          />

          <div className={styles.variantSection}>
            <p className={styles.variantSectionLabel}>
              Chỉnh giá từng kỳ hạn (VNĐ)
            </p>
            <div className={styles.variantGrid}>
              {editVariants.map((v, idx) => (
                <div key={v.id} className={styles.variantCard}>
                  <div className={styles.variantCardHeader}>
                    <span className={styles.variantLabel}>{v.label}</span>
                    <Badge
                      variant={v.hasWarranty === false ? "warning" : "success"}
                      size="sm"
                    >
                      {v.hasWarranty === false ? "Không BH" : "Có BH"}
                    </Badge>
                  </div>
                  <input
                    type="number"
                    value={v.price}
                    onChange={(e) => {
                      const nextPrice = Math.max(0, Number(e.target.value) || 0);
                      setEditVariants((prev) =>
                        prev.map((item, i) =>
                          i === idx ? { ...item, price: nextPrice } : item
                        )
                      );
                    }}
                    className={styles.variantPriceInput}
                  />
                </div>
              ))}
            </div>
          </div>

          <div className={styles.modalActions}>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setEditingProduct(null)}
            >
              Hủy
            </Button>
            <Button type="submit" variant="primary" size="sm">
              Lưu thay đổi
            </Button>
          </div>
        </form>
      </Modal>

      {/* Add Account Modal */}
      <Modal
        isOpen={addModalOpen}
        onClose={() => setAddModalOpen(false)}
        title="Thêm gói tài khoản số mới"
        description="Gói tài khoản mới sẽ mở bán ngay trên KT với đủ 4 kỳ hạn 1 / 3 / 6 / 12 tháng."
        size="md"
      >
        <form onSubmit={handleCreateAccount} className={styles.modalForm}>
          <Input
            label="Tên gói tài khoản"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="VD: ChatGPT Plus Chính Chủ"
          />
          <div className={styles.modalTwoCol}>
            <Input
              label="Nhà cung cấp"
              value={provider}
              onChange={(e) => setProvider(e.target.value)}
            />
            <Input
              label="Mã ký hiệu (3-4 chữ)"
              value={brandCode}
              onChange={(e) => setBrandCode(e.target.value)}
            />
          </div>
          <div className={styles.modalTwoCol}>
            <div className={styles.selectFieldGroup}>
              <label className={styles.selectLabel}>Danh mục</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as AccountCategory)}
                className={styles.modalSelect}
              >
                <option value="AI_TOOLS">Công cụ AI</option>
                <option value="ENTERTAINMENT">Giải trí & Streaming</option>
                <option value="DESIGN_WORK">Thiết kế & Văn phòng</option>
                <option value="DEV_CLOUD">Lập trình & Cloud</option>
                <option value="SECURITY_VPN">Bảo mật & VPN</option>
                <option value="EDUCATION">Học tập & Ngoại ngữ</option>
              </select>
            </div>
            <div className={styles.selectFieldGroup}>
              <label className={styles.selectLabel}>Hình thức gói</label>
              <select
                value={accountType}
                onChange={(e) =>
                  setAccountType(e.target.value as AccountPlanType)
                }
                className={styles.modalSelect}
              >
                <option value="UPGRADE_OWNER">Add Family chính chủ (Có BH)</option>
                <option value="PRIVATE_ACCOUNT">
                  Cấp Gmail riêng (Không BH)
                </option>
                <option value="SHARED_SLOT">Share Slot (Có BH)</option>
              </select>
            </div>
          </div>
          <div className={styles.modalTwoCol}>
            <Input
              label="Giá 1 Tháng (VNĐ)"
              type="number"
              required
              value={price}
              onChange={(e) => setPrice(e.target.value)}
            />
            <Input
              label="Số slot sẵn kho"
              type="number"
              required
              value={stock}
              onChange={(e) => setStock(e.target.value)}
            />
          </div>
          <Input
            label="Mô tả ngắn"
            value={shortDesc}
            onChange={(e) => setShortDesc(e.target.value)}
            placeholder="Full tính năng Pro, kích hoạt nhanh..."
          />
          <div className={styles.modalActions}>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setAddModalOpen(false)}
            >
              Hủy
            </Button>
            <Button type="submit" variant="primary" size="sm">
              Mở bán ngay
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
