"use client";

import * as React from "react";
import { usePathname } from "next/navigation";
import {
  Bot,
  Headset,
  MessageSquare,
  X,
  Send,
  Sparkles,
  RotateCcw,
  UserCheck,
  CheckCircle2,
} from "lucide-react";
import { useStore } from "@/context/store-context";
import type { SupportMessage } from "@/types/store";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { SHOP_CONFIG } from "@/lib/shop-config";

const INITIAL_AI_MESSAGES: SupportMessage[] = [
  {
    id: "welcome-ai",
    sender: "AI",
    senderName: "Trợ lý AI KT",
    text: "Xin chào! Mình là **Trợ lý AI KT**. Mình có thể tư vấn nhanh về giá, chính sách bảo hành gói **Gemini Pro Add Family** & **Cấp Mail Riêng**, hoặc kết nối bạn ngay với **nhân viên CSKH** nếu cần kiểm tra đơn hàng.",
    timestamp: new Date().toISOString(),
  },
];

const QUICK_PROMPTS = [
  "So sánh Add Family vs Cấp Gmail",
  "Chính sách bảo hành",
  "Xem bảng giá chi tiết",
  "Cách thanh toán & mã giảm giá",
  "Mình muốn gặp nhân viên CSKH",
];

function renderFormattedText(text: string) {
  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
  return parts.map((part, i) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return (
        <strong key={i} className="font-semibold text-[#f4f7fb]">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith("`") && part.endsWith("`")) {
      return (
        <code
          key={i}
          className="px-1.5 py-0.5 rounded bg-[#06070a] border border-[#252d40] font-mono text-[11px] text-[#00d4ff]"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    return <React.Fragment key={i}>{part}</React.Fragment>;
  });
}

export function FloatingSupportChat() {
  const pathname = usePathname() ?? "";
  const {
    currentUser,
    supportTickets,
    createSupportTicket,
    appendTicketMessage,
  } = useStore();

  const [isOpen, setIsOpen] = React.useState(false);
  const [input, setInput] = React.useState("");
  const [isThinking, setIsThinking] = React.useState(false);

  // Local AI session before handoff
  const [aiMessages, setAiMessages] =
    React.useState<SupportMessage[]>(INITIAL_AI_MESSAGES);
  const [handoffFormOpen, setHandoffFormOpen] = React.useState(false);
  const [handoffReason, setHandoffReason] = React.useState(
    "Khách yêu cầu gặp nhân viên CSKH"
  );
  const [activeTicketId, setActiveTicketId] = React.useState<string | null>(
    null
  );

  // Handoff contact fields
  const [customerName, setCustomerName] = React.useState(
    currentUser?.fullName ?? ""
  );
  const [customerTelegram, setCustomerTelegram] = React.useState(
    currentUser?.telegramHandle ?? ""
  );
  const [orderCode, setOrderCode] = React.useState("");

  React.useEffect(() => {
    if (currentUser) {
      setCustomerName((prev) => prev || currentUser.fullName);
      setCustomerTelegram((prev) => prev || currentUser.telegramHandle);
    }
  }, [currentUser]);

  const activeTicket = React.useMemo(
    () => supportTickets.find((t) => t.id === activeTicketId) ?? null,
    [supportTickets, activeTicketId]
  );

  const displayedMessages = activeTicket ? activeTicket.messages : aiMessages;
  const scrollRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [displayedMessages, isThinking, handoffFormOpen, isOpen]);

  async function sendMessage(rawText?: string) {
    const text = (rawText ?? input).trim();
    if (!text || isThinking) return;
    setInput("");

    // If already handed off to Human CSKH ticket -> append directly to live ticket
    if (activeTicket) {
      appendTicketMessage(activeTicket.id, {
        sender: "USER",
        senderName: activeTicket.customerName,
        text,
      });
      return;
    }

    // Otherwise handle with AI Support API first
    const userMsg: SupportMessage = {
      id: `user-${Date.now()}`,
      sender: "USER",
      senderName: currentUser?.fullName ?? "Bạn",
      text,
      timestamp: new Date().toISOString(),
    };

    const nextHistory = [...aiMessages, userMsg];
    setAiMessages(nextHistory);
    setIsThinking(true);

    try {
      const res = await fetch("/api/support-chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: text,
          history: nextHistory.slice(-6).map((m) => ({
            sender: m.sender,
            text: m.text,
          })),
        }),
      });

      const data = (await res.json()) as {
        reply: string;
        needsHuman?: boolean;
        reason?: string;
      };

      const aiMsg: SupportMessage = {
        id: `ai-${Date.now()}`,
        sender: "AI",
        senderName: "Trợ lý AI KT",
        text: data.reply,
        timestamp: new Date().toISOString(),
        suggestHandoff: Boolean(data.needsHuman),
      };

      setAiMessages((prev) => [...prev, aiMsg]);

      if (data.needsHuman) {
        setHandoffReason(data.reason || `Cần nhân viên hỗ trợ: ${text}`);
        setHandoffFormOpen(true);
      }
    } catch {
      setAiMessages((prev) => [
        ...prev,
        {
          id: `ai-err-${Date.now()}`,
          sender: "AI",
          senderName: "Trợ lý AI KT",
          text: "Kết nối AI tạm gián đoạn. Mình sẽ chuyển bạn sang **nhân viên CSKH** để hỗ trợ trực tiếp ngay nhé!",
          timestamp: new Date().toISOString(),
          suggestHandoff: true,
        },
      ]);
      setHandoffReason("Lỗi kết nối AI — chuyển nhân viên trực tiếp");
      setHandoffFormOpen(true);
    } finally {
      setIsThinking(false);
    }
  }

  async function handleConfirmHandoff(e: React.FormEvent) {
    e.preventDefault();
    const name = customerName.trim() || "Khách hàng KT";
    const tg = customerTelegram.trim() || "Chưa cung cấp";

    const systemBridge: SupportMessage = {
      id: `sys-${Date.now()}`,
      sender: "SYSTEM",
      senderName: "Hệ thống",
      text: `Đã chuyển phiên trò chuyện sang Nhân viên CSKH${
        orderCode.trim() ? ` (Mã đơn: ${orderCode.trim().toUpperCase()})` : ""
      }.`,
      timestamp: new Date().toISOString(),
    };

    const ticket = await createSupportTicket({
      customerName: name,
      customerTelegram: tg,
      orderCode: orderCode.trim() || undefined,
      reason: handoffReason,
      messages: [...aiMessages, systemBridge],
    });

    if (ticket) {
      setActiveTicketId(ticket.id);
      setHandoffFormOpen(false);
    }
  }

  function handleResetSession() {
    setActiveTicketId(null);
    setHandoffFormOpen(false);
    setAiMessages(INITIAL_AI_MESSAGES);
    setInput("");
  }

  if (pathname.startsWith("/admin")) return null;

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col items-end gap-3">
      {/* Expanded Chat Window */}
      {isOpen && (
        <div className="w-[calc(100vw-2rem)] sm:w-[390px] h-[560px] max-h-[82vh] bg-[#0b0e14] border border-[#252d40] rounded-[18px] shadow-[0_24px_70px_rgba(0,0,0,0.85)] flex flex-col overflow-hidden">
          {/* Header */}
          <div className="px-4 py-3.5 bg-[#11141c] border-b border-[#1e2433] flex items-center justify-between gap-2">
            <div className="flex items-center gap-3 min-w-0">
              <div
                className={`size-10 rounded-[12px] flex items-center justify-center shrink-0 border ${
                  activeTicket
                    ? "bg-emerald-500/15 border-emerald-500/35 text-emerald-400"
                    : "bg-[#00d4ff]/15 border-[#00d4ff]/35 text-[#00d4ff]"
                }`}
              >
                {activeTicket ? (
                  <Headset className="size-5" />
                ) : (
                  <Bot className="size-5" />
                )}
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <p className="text-[14px] font-bold text-[#f4f7fb] truncate">
                    {activeTicket
                      ? "Nhân viên CSKH KT"
                      : "Trợ lý AI KT"}
                  </p>
                  <span className="size-2 rounded-full bg-emerald-400 shrink-0" />
                </div>
                <p className="text-[11px] font-mono text-[#8b97ae] truncate">
                  {activeTicket
                    ? `Ticket ${activeTicket.id} • Đang hỗ trợ`
                    : "AI trả lời 24/7 • Chuyển nhân viên khi cần"}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              {!activeTicket && (
                <button
                  type="button"
                  onClick={() => {
                    setHandoffReason("Khách chủ động yêu cầu gặp nhân viên CSKH");
                    setHandoffFormOpen(true);
                  }}
                  title="Gặp nhân viên CSKH"
                  className="h-8 px-2.5 rounded-[8px] bg-[#0b0e14] hover:bg-emerald-500/15 border border-[#232a3c] hover:border-emerald-500/40 text-[11px] font-semibold text-emerald-400 inline-flex items-center gap-1 transition-colors cursor-pointer"
                >
                  <Headset className="size-3.5" />
                  <span className="hidden sm:inline">Gặp NV</span>
                </button>
              )}

              <button
                type="button"
                onClick={handleResetSession}
                title="Bắt đầu phiên chat mới"
                className="size-8 rounded-[8px] hover:bg-[#1a2030] text-[#8b97ae] hover:text-[#f4f7fb] flex items-center justify-center cursor-pointer"
              >
                <RotateCcw className="size-3.5" />
              </button>

              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Thu gọn khung chat"
                className="size-8 rounded-[8px] hover:bg-[#1a2030] text-[#8b97ae] hover:text-[#f4f7fb] flex items-center justify-center cursor-pointer"
              >
                <X className="size-4.5" />
              </button>
            </div>
          </div>

          {/* Messages Stream */}
          <div
            ref={scrollRef}
            className="flex-1 overflow-y-auto p-4 space-y-3.5 bg-[#06070a]"
          >
            {displayedMessages.map((msg) => {
              if (msg.sender === "SYSTEM") {
                return (
                  <div key={msg.id} className="flex justify-center">
                    <span className="px-3 py-1 rounded-full bg-[#11141c] border border-[#232a3c] text-[11px] font-mono text-[#8b97ae] text-center">
                      {msg.text}
                    </span>
                  </div>
                );
              }

              const isUser = msg.sender === "USER";
              const isStaff = msg.sender === "STAFF";

              return (
                <div
                  key={msg.id}
                  className={`flex flex-col ${
                    isUser ? "items-end" : "items-start"
                  } space-y-1`}
                >
                  <div className="flex items-center gap-1.5 px-1">
                    {!isUser && (
                      <span
                        className={`text-[10px] font-mono font-semibold ${
                          isStaff ? "text-emerald-400" : "text-[#00d4ff]"
                        }`}
                      >
                        {msg.senderName}
                      </span>
                    )}
                  </div>

                  <div
                    className={`max-w-[86%] rounded-[14px] px-3.5 py-2.5 text-[13px] leading-relaxed whitespace-pre-line ${
                      isUser
                        ? "bg-[#00d4ff] text-[#031018] font-medium rounded-br-[4px]"
                        : isStaff
                        ? "bg-emerald-500/12 border border-emerald-500/30 text-[#e2e8f0] rounded-bl-[4px]"
                        : "bg-[#11141c] border border-[#1e2433] text-[#cbd5e1] rounded-bl-[4px]"
                    }`}
                  >
                    {isUser ? msg.text : renderFormattedText(msg.text)}
                  </div>

                  {msg.suggestHandoff && !activeTicket && !handoffFormOpen && (
                    <button
                      type="button"
                      onClick={() => setHandoffFormOpen(true)}
                      className="mt-1 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[8px] bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/40 text-emerald-400 text-[12px] font-semibold cursor-pointer transition-colors"
                    >
                      <Headset className="size-3.5" />
                      <span>Chuyển nhân viên CSKH ngay</span>
                    </button>
                  )}
                </div>
              );
            })}

            {isThinking && (
              <div className="flex items-start">
                <div className="px-3.5 py-2.5 rounded-[14px] bg-[#11141c] border border-[#1e2433] text-[12px] text-[#8b97ae] inline-flex items-center gap-2">
                  <Sparkles className="size-3.5 text-[#00d4ff] animate-pulse" />
                  <span>Trợ lý AI đang kiểm tra thông tin...</span>
                </div>
              </div>
            )}

            {/* Quick Suggestion Chips (only when in AI mode & early conversation) */}
            {!activeTicket && !handoffFormOpen && aiMessages.length <= 2 && (
              <div className="pt-1 flex flex-wrap gap-1.5">
                {QUICK_PROMPTS.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => sendMessage(prompt)}
                    className="px-2.5 py-1.5 rounded-[8px] bg-[#11141c] hover:bg-[#00d4ff]/12 border border-[#232a3c] hover:border-[#00d4ff]/40 text-[11px] text-[#cbd5e1] hover:text-[#00d4ff] transition-colors cursor-pointer text-left"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            )}

            {/* Inline Human Handoff Form */}
            {handoffFormOpen && !activeTicket && (
              <form
                onSubmit={handleConfirmHandoff}
                className="p-3.5 rounded-[14px] bg-[#11141c] border border-emerald-500/40 space-y-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-emerald-400 text-[13px] font-bold">
                    <UserCheck className="size-4" />
                    <span>Kết nối nhân viên CSKH</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setHandoffFormOpen(false)}
                    className="text-[#647087] hover:text-[#f4f7fb] cursor-pointer"
                  >
                    <X className="size-3.5" />
                  </button>
                </div>

                <p className="text-[11px] text-[#8b97ae] leading-relaxed">
                  Toàn bộ lịch sử chat sẽ được gửi kèm để nhân viên hỗ trợ bạn ngay mà không cần kể lại.
                </p>

                <div className="space-y-2">
                  <input
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Tên của bạn *"
                    className="w-full h-9 px-3 rounded-[8px] bg-[#0b0e14] border border-[#232a3c] text-[12px] text-[#f4f7fb] placeholder:text-[#647087] outline-none focus:border-emerald-400"
                  />
                  <input
                    type="text"
                    required
                    value={customerTelegram}
                    onChange={(e) => setCustomerTelegram(e.target.value)}
                    placeholder="Telegram (@username hoặc SĐT) *"
                    className="w-full h-9 px-3 rounded-[8px] bg-[#0b0e14] border border-[#232a3c] text-[12px] text-[#f4f7fb] placeholder:text-[#647087] outline-none focus:border-emerald-400"
                  />
                  <input
                    type="text"
                    value={orderCode}
                    onChange={(e) => setOrderCode(e.target.value)}
                    placeholder="Mã đơn hàng nếu có (VD: ORD-KT-...)"
                    className="w-full h-9 px-3 rounded-[8px] bg-[#0b0e14] border border-[#232a3c] text-[12px] font-mono text-[#f4f7fb] placeholder:text-[#647087] outline-none focus:border-emerald-400"
                  />
                </div>

                <Button
                  type="submit"
                  variant="primary"
                  size="sm"
                  className="w-full bg-emerald-400 hover:bg-emerald-300 text-[#031018]"
                  leftIcon={<Headset className="size-3.5" />}
                >
                  Xác nhận chuyển nhân viên ngay
                </Button>
              </form>
            )}

            {/* Active Ticket Resolved Banner */}
            {activeTicket?.status === "RESOLVED" && (
              <div className="p-3 rounded-[10px] bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-between gap-2 text-[12px] text-emerald-300">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="size-4" />
                  Phiên hỗ trợ đã hoàn tất
                </span>
                <button
                  type="button"
                  onClick={handleResetSession}
                  className="underline font-semibold cursor-pointer"
                >
                  Chat mới
                </button>
              </div>
            )}
          </div>

          {/* Active Human Agent Info Strip */}
          {activeTicket && (
            <div className="px-4 py-2 bg-[#11141c] border-t border-[#1e2433] flex items-center justify-between text-[11px]">
              <a
                href={SHOP_CONFIG.telegramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-emerald-400 hover:underline font-mono flex items-center gap-1.5"
              >
                <Send className="size-3" />
                Telegram: {SHOP_CONFIG.telegramUsername}
              </a>
              <Badge variant="success" size="sm">
                Đã nối NV CSKH
              </Badge>
            </div>
          )}

          {/* Input Bar */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void sendMessage();
            }}
            className="p-3 bg-[#11141c] border-t border-[#1e2433] flex items-center gap-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              disabled={activeTicket?.status === "RESOLVED"}
              placeholder={
                activeTicket
                  ? "Nhắn tiếp cho nhân viên CSKH..."
                  : "Hỏi AI về Gemini Pro, giá, bảo hành..."
              }
              className="flex-1 h-10 px-3.5 rounded-[10px] bg-[#0b0e14] border border-[#232a3c] text-[13px] text-[#f4f7fb] placeholder:text-[#647087] outline-none focus:border-[#00d4ff] disabled:opacity-50"
            />
            <button
              type="submit"
              disabled={!input.trim() || isThinking || activeTicket?.status === "RESOLVED"}
              aria-label="Gửi tin nhắn"
              className="size-10 rounded-[10px] bg-[#00d4ff] hover:bg-[#38e0ff] text-[#031018] flex items-center justify-center transition-colors cursor-pointer disabled:opacity-40 shrink-0"
            >
              <Send className="size-4" />
            </button>
          </form>
        </div>
      )}

      {/* Floating Launcher Pill */}
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-label="Mở góc chat hỗ trợ AI & CSKH"
        className="h-13 pl-4 pr-5 rounded-full bg-[#11141c] hover:bg-[#161b26] border border-[#00d4ff]/50 shadow-[0_10px_36px_rgba(0,212,255,0.22)] flex items-center gap-3 transition-all cursor-pointer group"
      >
        <div className="relative size-9 rounded-full bg-gradient-to-br from-[#00d4ff] to-[#0284c7] text-[#031018] flex items-center justify-center">
          {isOpen ? (
            <X className="size-4.5 stroke-[2.4]" />
          ) : activeTicket ? (
            <Headset className="size-4.5 stroke-[2.2]" />
          ) : (
            <MessageSquare className="size-4.5 stroke-[2.2]" />
          )}
          <span className="absolute -top-0.5 -right-0.5 size-2.5 rounded-full bg-emerald-400 ring-2 ring-[#11141c]" />
        </div>
        <div className="text-left">
          <p className="text-[13px] font-bold text-[#f4f7fb] leading-tight">
            {activeTicket ? "CSKH đang hỗ trợ" : "Chat AI & CSKH"}
          </p>
          <p className="text-[10px] font-mono text-[#00d4ff]">
            {activeTicket ? activeTicket.id : "Trực tuyến 24/7"}
          </p>
        </div>
      </button>
    </div>
  );
}
