"use client";

import * as React from "react";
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

export default function AdminDashboardPage() {
  const {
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

  return (
    <div className="min-h-screen bg-[#06070a] text-[#f4f7fb] py-10 px-5 lg:px-12">
      <div className="max-w-[1380px] mx-auto space-y-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#1e2433]">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-2 text-[11px] font-mono font-bold text-[#00d4ff] uppercase tracking-widest">
              <ShieldCheck className="size-4" />
              KT ADMIN PORTAL
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold">
              Quản trị gói tài khoản, kho Gmail & CSKH
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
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
              leftIcon={<RotateCcw className="size-4" />}
            >
              Reset về trống (0)
            </Button>
            <Button
              variant="primary"
              size="md"
              onClick={() => setAddModalOpen(true)}
              leftIcon={<Plus className="size-4" />}
            >
              Thêm gói tài khoản mới
            </Button>
          </div>
        </div>

        {/* 4 KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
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
            <div
              key={kpi.label}
              className="p-5 rounded-[14px] bg-[#11141c] border border-[#1e2433] space-y-3"
            >
              <div className="flex items-center justify-between">
                <span className="text-[12px] text-[#8b97ae] font-medium">
                  {kpi.label}
                </span>
                <div className="size-9 rounded-[8px] bg-[#00d4ff]/10 border border-[#00d4ff]/25 text-[#00d4ff] flex items-center justify-center">
                  <kpi.icon className="size-4.5" />
                </div>
              </div>
              <p className="text-2xl font-mono font-bold text-[#f4f7fb]">
                {kpi.value}
              </p>
              <p className="text-[11px] text-emerald-400 font-mono">{kpi.sub}</p>
            </div>
          ))}
        </div>

        {/* Tabs */}
        <div className="flex items-center gap-2 flex-wrap border-b border-[#1e2433] pb-3">
          <button
            type="button"
            onClick={() => setActiveTab("ACCOUNTS")}
            className={`px-4 py-2 rounded-[8px] text-[13px] font-semibold cursor-pointer transition-colors ${
              activeTab === "ACCOUNTS"
                ? "bg-[#00d4ff] text-[#031018]"
                : "bg-[#11141c] text-[#8b97ae] border border-[#1e2433] hover:text-[#f4f7fb]"
            }`}
          >
            Gói tài khoản ({products.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("GMAIL_STOCK")}
            className={`px-4 py-2 rounded-[8px] text-[13px] font-semibold cursor-pointer transition-colors inline-flex items-center gap-2 ${
              activeTab === "GMAIL_STOCK"
                ? "bg-[#00d4ff] text-[#031018]"
                : "bg-[#11141c] text-[#8b97ae] border border-[#1e2433] hover:text-[#f4f7fb]"
            }`}
          >
            <Mail className="size-4" />
            <span>Kho Gmail cấp sẵn ({availableGmails.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("ORDERS")}
            className={`px-4 py-2 rounded-[8px] text-[13px] font-semibold cursor-pointer transition-colors inline-flex items-center gap-2 ${
              activeTab === "ORDERS"
                ? "bg-[#00d4ff] text-[#031018]"
                : "bg-[#11141c] text-[#8b97ae] border border-[#1e2433] hover:text-[#f4f7fb]"
            }`}
          >
            <ShoppingBag className="size-4" />
            <span>Đơn hàng ({orders.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("CSKH")}
            className={`px-4 py-2 rounded-[8px] text-[13px] font-semibold cursor-pointer transition-colors inline-flex items-center gap-2 ${
              activeTab === "CSKH"
                ? "bg-emerald-400 text-[#031018]"
                : "bg-[#11141c] text-[#8b97ae] border border-[#1e2433] hover:text-[#f4f7fb]"
            }`}
          >
            <Headset className="size-4" />
            <span>CSKH từ AI ({supportTickets.length})</span>
          </button>
        </div>

        {/* TAB 1: PRODUCTS */}
        {activeTab === "ACCOUNTS" && (
          <div className="bg-[#11141c] border border-[#1e2433] rounded-[14px] overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[780px]">
              <thead>
                <tr className="border-b border-[#1e2433] bg-[#0b0e14] text-[11px] font-mono uppercase tracking-wider text-[#647087]">
                  <th className="py-3.5 px-5">Gói tài khoản</th>
                  <th className="py-3.5 px-4">Hình thức</th>
                  <th className="py-3.5 px-4">Giá từ</th>
                  <th className="py-3.5 px-4">Số slot tồn</th>
                  <th className="py-3.5 px-5 text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1e2433] text-[13px]">
                {products.map((p) => {
                  const planMeta = getAccountTypeLabel(p.accountType);
                  return (
                    <tr
                      key={p.id}
                      className="hover:bg-[#151924] transition-colors"
                    >
                      <td className="py-3.5 px-5">
                        <div className="flex items-center gap-3">
                          <ServiceArtwork
                            brandCode={p.brandCode}
                            provider={p.provider}
                            accentHex={p.accentHex}
                            category={p.category}
                            size="sm"
                          />
                          <div>
                            <p className="font-semibold text-[#f4f7fb]">
                              {p.name}
                            </p>
                            <p className="text-[11px] font-mono text-[#647087]">
                              {p.variants.length} mức giá kỳ hạn • Đã bán{" "}
                              {p.soldCount}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 px-4">
                        <Badge variant={planMeta.variant} size="sm">
                          {p.variants.length > 4
                            ? "Add Family & Cấp Mail"
                            : planMeta.shortLabel}
                        </Badge>
                      </td>
                      <td className="py-3.5 px-4 font-mono font-bold text-[#00d4ff]">
                        {formatCurrency(p.price)}
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => updateProductStock(p.id, p.stock - 1)}
                            className="size-7 rounded-[6px] bg-[#0b0e14] border border-[#232a3c] text-[#cbd5e1] hover:border-[#00d4ff] cursor-pointer"
                          >
                            -
                          </button>
                          <span className="w-8 text-center font-mono font-bold">
                            {p.stock}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateProductStock(p.id, p.stock + 1)}
                            className="size-7 rounded-[6px] bg-[#0b0e14] border border-[#232a3c] text-[#cbd5e1] hover:border-[#00d4ff] cursor-pointer"
                          >
                            +
                          </button>
                        </div>
                      </td>
                      <td className="py-3.5 px-5 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => openEditModal(p)}
                            className="px-2.5 py-1.5 rounded-[8px] bg-[#00d4ff]/12 hover:bg-[#00d4ff]/25 border border-[#00d4ff]/30 text-[#00d4ff] text-[12px] font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                            title="Sửa thông tin & bảng giá"
                          >
                            <Pencil className="size-3.5" />
                            <span>Sửa giá</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteProduct(p.id)}
                            className="p-2 rounded-[8px] text-[#8b97ae] hover:text-rose-400 hover:bg-rose-500/10 cursor-pointer"
                            title="Xóa gói"
                          >
                            <Trash2 className="size-4" />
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
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Import Box */}
            <form
              onSubmit={handleImportGmails}
              className="lg:col-span-5 bg-[#11141c] border border-[#1e2433] rounded-[14px] p-5 space-y-4"
            >
              <div className="space-y-1">
                <h2 className="text-[16px] font-bold text-[#f4f7fb] flex items-center gap-2">
                  <Upload className="size-4.5 text-[#00d4ff]" />
                  Nhập danh sách Gmail cấp riêng
                </h2>
                <p className="text-[12px] text-[#8b97ae] leading-relaxed">
                  Dán mỗi dòng 1 tài khoản theo định dạng{" "}
                  <code className="px-1.5 py-0.5 rounded bg-[#06070a] text-[#00d4ff] font-mono">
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
                className="w-full p-3.5 rounded-[10px] bg-[#0b0e14] border border-[#232a3c] font-mono text-[12px] text-[#f4f7fb] placeholder:text-[#647087] outline-none focus:border-[#00d4ff]"
              />

              <Button
                type="submit"
                variant="primary"
                size="md"
                className="w-full"
                leftIcon={<Plus className="size-4" />}
              >
                Nhập vào kho Gmail tự động
              </Button>
            </form>

            {/* Stock List */}
            <div className="lg:col-span-7 bg-[#11141c] border border-[#1e2433] rounded-[14px] overflow-hidden">
              <div className="px-5 py-4 border-b border-[#1e2433] flex items-center justify-between">
                <h3 className="text-[15px] font-bold text-[#f4f7fb]">
                  Danh sách Gmail trong kho ({gmailStock.length})
                </h3>
                <Badge variant="success" size="sm">
                  Sẵn sàng giao: {availableGmails.length}
                </Badge>
              </div>

              {gmailStock.length === 0 ? (
                <div className="p-10 text-center text-[13px] text-[#8b97ae] space-y-1">
                  <p className="font-semibold text-[#f4f7fb]">
                    Kho Gmail cấp riêng đang trống
                  </p>
                  <p>
                    Dán danh sách `email|password` ở khung bên trái để hệ thống tự động xuất tài khoản thật cho khách.
                  </p>
                </div>
              ) : (
                <div className="divide-y divide-[#1e2433] max-h-[420px] overflow-y-auto">
                  {gmailStock.map((item) => {
                    const isShown = revealedStockIds.includes(item.id);
                    return (
                      <div
                        key={item.id}
                        className="px-5 py-3.5 flex flex-wrap items-center justify-between gap-3 text-[13px]"
                      >
                        <div className="min-w-0 space-y-0.5">
                          <div className="flex items-center gap-2">
                            <span className="font-mono font-semibold text-[#f4f7fb] truncate">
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
                          <p className="text-[12px] font-mono text-[#8b97ae]">
                            Pass:{" "}
                            <span className="text-[#00d4ff]">
                              {isShown ? item.password : "••••••••••"}
                            </span>
                          </p>
                        </div>

                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() =>
                              setRevealedStockIds((prev) =>
                                prev.includes(item.id)
                                  ? prev.filter((x) => x !== item.id)
                                  : [...prev, item.id]
                              )
                            }
                            className="p-2 rounded-[8px] hover:bg-[#1a2030] text-[#8b97ae] hover:text-[#f4f7fb] cursor-pointer"
                            title="Hiện/Ẩn mật khẩu"
                          >
                            {isShown ? (
                              <EyeOff className="size-4" />
                            ) : (
                              <Eye className="size-4" />
                            )}
                          </button>
                          {item.status === "AVAILABLE" && (
                            <button
                              type="button"
                              onClick={() => deleteGmailStockItem(item.id)}
                              className="p-2 rounded-[8px] text-[#8b97ae] hover:text-rose-400 hover:bg-rose-500/10 cursor-pointer"
                              title="Xóa khỏi kho"
                            >
                              <Trash2 className="size-4" />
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
          <div className="bg-[#11141c] border border-[#1e2433] rounded-[14px] overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[780px]">
              <thead>
                <tr className="border-b border-[#1e2433] bg-[#0b0e14] text-[11px] font-mono uppercase tracking-wider text-[#647087]">
                  <th className="py-3.5 px-5">Mã đơn</th>
                  <th className="py-3.5 px-4">Email nhận / Telegram</th>
                  <th className="py-3.5 px-4">Thời gian</th>
                  <th className="py-3.5 px-4">Tổng tiền</th>
                  <th className="py-3.5 px-4">Trạng thái</th>
                  <th className="py-3.5 px-5 text-right">Cập nhật</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1e2433] text-[13px]">
                {orders.length === 0 ? (
                  <tr>
                    <td
                      colSpan={6}
                      className="py-10 px-5 text-center text-[#8b97ae]"
                    >
                      Chưa có đơn hàng nào. Đơn phát sinh khi khách đặt mua sẽ tự động hiện tại đây.
                    </td>
                  </tr>
                ) : (
                  orders.map((ord) => {
                    const st = getOrderStatusBadge(ord.status);
                    return (
                      <tr
                        key={ord.id}
                        className="hover:bg-[#151924] transition-colors"
                      >
                        <td className="py-3.5 px-5 font-mono font-bold text-[#00d4ff]">
                          {ord.id}
                        </td>
                        <td className="py-3.5 px-4">
                          <p className="font-mono text-[#f4f7fb] text-[12px]">
                            {ord.deliveryEmail}
                          </p>
                          <p className="text-[11px] font-mono text-[#647087]">
                            Telegram: {ord.contactTelegram}
                          </p>
                        </td>
                        <td className="py-3.5 px-4 text-[#8b97ae]">
                          {formatDate(ord.createdAt, "datetime")}
                        </td>
                        <td className="py-3.5 px-4 font-mono font-bold text-[#f4f7fb]">
                          {formatCurrency(ord.total)}
                        </td>
                        <td className="py-3.5 px-4">
                          <Badge variant={st.variant} size="sm" dot>
                            {st.label}
                          </Badge>
                        </td>
                        <td className="py-3.5 px-5 text-right">
                          <select
                            value={ord.status}
                            onChange={(e) =>
                              updateOrderStatus(
                                ord.id,
                                e.target.value as OrderStatus
                              )
                            }
                            className="h-9 px-2.5 rounded-[8px] bg-[#0b0e14] border border-[#232a3c] text-[12px] text-[#f4f7fb] outline-none focus:border-[#00d4ff]"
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
          <div className="space-y-4">
            {supportTickets.length === 0 ? (
              <div className="p-10 rounded-[14px] bg-[#11141c] border border-[#1e2433] text-center space-y-2">
                <Headset className="size-8 text-[#00d4ff] mx-auto" />
                <p className="text-[15px] font-bold text-[#f4f7fb]">
                  Chưa có phiên chat nào được AI chuyển sang nhân viên
                </p>
                <p className="text-[13px] text-[#8b97ae]">
                  Khi khách hàng bấm &ldquo;Gặp nhân viên&rdquo; hoặc AI không tự xử lý được trong góc chat, toàn bộ hội thoại sẽ xuất hiện ngay tại đây.
                </p>
              </div>
            ) : (
              supportTickets.map((ticket) => {
                const draft = replyDrafts[ticket.id] ?? "";
                return (
                  <div
                    key={ticket.id}
                    className="bg-[#11141c] border border-[#1e2433] rounded-[14px] p-5 space-y-4"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3 pb-3 border-b border-[#1e2433]">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2.5 flex-wrap">
                          <span className="font-mono font-bold text-emerald-400 text-[14px]">
                            {ticket.id}
                          </span>
                          <span className="text-[14px] font-bold text-[#f4f7fb]">
                            {ticket.customerName}
                          </span>
                          <span className="text-[12px] font-mono text-[#8b97ae]">
                            Telegram: {ticket.customerTelegram}
                          </span>
                          {ticket.orderCode && (
                            <Badge variant="brand" size="sm">
                              Đơn {ticket.orderCode}
                            </Badge>
                          )}
                        </div>
                        <p className="text-[12px] text-amber-400">
                          Lý do AI chuyển: {ticket.reason}
                        </p>
                      </div>

                      <div className="flex items-center gap-2">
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
                            leftIcon={<CheckCircle2 className="size-3.5" />}
                          >
                            Đóng ticket
                          </Button>
                        )}
                      </div>
                    </div>

                    <div className="max-h-[220px] overflow-y-auto space-y-2 p-3.5 rounded-[10px] bg-[#0b0e14] border border-[#1e2433]">
                      {ticket.messages.map((m) => (
                        <div key={m.id} className="text-[12px] leading-relaxed">
                          <span
                            className={`font-mono font-bold mr-2 ${
                              m.sender === "USER"
                                ? "text-[#f4f7fb]"
                                : m.sender === "STAFF"
                                ? "text-emerald-400"
                                : m.sender === "AI"
                                ? "text-[#00d4ff]"
                                : "text-[#647087]"
                            }`}
                          >
                            [{m.senderName}]:
                          </span>
                          <span className="text-[#cbd5e1]">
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
                        className="flex items-center gap-2"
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
                          className="flex-1 h-10 px-3.5 rounded-[8px] bg-[#0b0e14] border border-[#232a3c] text-[13px] text-[#f4f7fb] placeholder:text-[#647087] outline-none focus:border-emerald-400"
                        />
                        <Button
                          type="submit"
                          variant="primary"
                          size="sm"
                          className="h-10 bg-emerald-400 hover:bg-emerald-300 text-[#031018]"
                          rightIcon={<Send className="size-3.5" />}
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
        <form onSubmit={handleSaveEdit} className="space-y-4">
          <Input
            label="Tên gói sản phẩm"
            required
            value={editName}
            onChange={(e) => setEditName(e.target.value)}
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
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

          <div className="space-y-2.5 pt-2">
            <p className="text-[12px] font-mono font-bold uppercase tracking-wider text-[#00d4ff]">
              Chỉnh giá từng kỳ hạn (VNĐ)
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[260px] overflow-y-auto pr-1">
              {editVariants.map((v, idx) => (
                <div
                  key={v.id}
                  className="p-3 rounded-[10px] bg-[#0b0e14] border border-[#1e2433] space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[12px] font-semibold text-[#f4f7fb] truncate">
                      {v.label}
                    </span>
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
                    className="w-full h-9 px-3 rounded-[8px] bg-[#11141c] border border-[#232a3c] font-mono text-[13px] text-[#00d4ff] outline-none focus:border-[#00d4ff]"
                  />
                </div>
              ))}
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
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
        <form onSubmit={handleCreateAccount} className="space-y-4">
          <Input
            label="Tên gói tài khoản"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="VD: ChatGPT Plus Chính Chủ"
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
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
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="block text-[13px] font-medium text-[#cbd5e1]">
                Danh mục
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as AccountCategory)}
                className="w-full h-[44px] px-3 rounded-[8px] bg-[#0b0e14] border border-[#232a3c] text-[14px] text-[#f4f7fb] outline-none focus:border-[#00d4ff]"
              >
                <option value="AI_TOOLS">Công cụ AI</option>
                <option value="ENTERTAINMENT">Giải trí & Streaming</option>
                <option value="DESIGN_WORK">Thiết kế & Văn phòng</option>
                <option value="DEV_CLOUD">Lập trình & Cloud</option>
                <option value="SECURITY_VPN">Bảo mật & VPN</option>
                <option value="EDUCATION">Học tập & Ngoại ngữ</option>
              </select>
            </div>
            <div className="space-y-1.5">
              <label className="block text-[13px] font-medium text-[#cbd5e1]">
                Hình thức gói
              </label>
              <select
                value={accountType}
                onChange={(e) =>
                  setAccountType(e.target.value as AccountPlanType)
                }
                className="w-full h-[44px] px-3 rounded-[8px] bg-[#0b0e14] border border-[#232a3c] text-[14px] text-[#f4f7fb] outline-none focus:border-[#00d4ff]"
              >
                <option value="UPGRADE_OWNER">Add Family chính chủ (Có BH)</option>
                <option value="PRIVATE_ACCOUNT">
                  Cấp Gmail riêng (Không BH)
                </option>
                <option value="SHARED_SLOT">Share Slot (Có BH)</option>
              </select>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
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
          <div className="flex justify-end gap-2 pt-2">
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
