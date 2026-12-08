"use client";

import * as React from "react";
import Link from "next/link";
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
import { cn } from "@/lib/utils";
import styles from "./floating-support-chat.module.css";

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
        <strong key={i} className={styles.strongText}>
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith("`") && part.endsWith("`")) {
      return (
        <code key={i} className={styles.inlineCode}>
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

  const [aiMessages, setAiMessages] =
    React.useState<SupportMessage[]>(INITIAL_AI_MESSAGES);
  const [handoffFormOpen, setHandoffFormOpen] = React.useState(false);
  const [handoffReason, setHandoffReason] = React.useState(
    "Khách yêu cầu gặp nhân viên CSKH"
  );
  const [activeTicketId, setActiveTicketId] = React.useState<string | null>(
    null
  );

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

    if (activeTicket) {
      appendTicketMessage(activeTicket.id, {
        sender: "USER",
        senderName: activeTicket.customerName,
        text,
      });
      return;
    }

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
    <div className={styles.widgetRoot}>
      {isOpen && (
        <div className={styles.chatWindow}>
          <div className={styles.header}>
            <div className={styles.headerIdentity}>
              <div
                className={cn(
                  styles.avatarBadge,
                  activeTicket ? styles.avatarStaff : styles.avatarAi
                )}
              >
                {activeTicket ? (
                  <Headset className={styles.avatarIcon} />
                ) : (
                  <Bot className={styles.avatarIcon} />
                )}
              </div>
              <div className={styles.identityMeta}>
                <div className={styles.titleRow}>
                  <p className={styles.title}>
                    {activeTicket ? "Nhân viên CSKH KT" : "Trợ lý AI KT"}
                  </p>
                  <span className={styles.onlineDot} />
                </div>
                <p className={styles.subtitle}>
                  {activeTicket
                    ? `Ticket ${activeTicket.id} • Đang hỗ trợ`
                    : "AI trả lời 24/7 • Chuyển nhân viên khi cần"}
                </p>
              </div>
            </div>

            <div className={styles.headerControls}>
              {!activeTicket && (
                <button
                  type="button"
                  onClick={() => {
                    setHandoffReason("Khách chủ động yêu cầu gặp nhân viên CSKH");
                    setHandoffFormOpen(true);
                  }}
                  title="Gặp nhân viên CSKH"
                  className={styles.staffButton}
                >
                  <Headset className={styles.iconSm} />
                  <span className={styles.staffButtonLabel}>Gặp NV</span>
                </button>
              )}

              <button
                type="button"
                onClick={handleResetSession}
                title="Bắt đầu phiên chat mới"
                className={styles.iconButton}
              >
                <RotateCcw className={styles.iconSm} />
              </button>

              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Thu gọn khung chat"
                className={styles.iconButton}
              >
                <X className={styles.iconMd} />
              </button>
            </div>
          </div>

          <div ref={scrollRef} className={styles.messagesStream}>
            {displayedMessages.map((msg) => {
              if (msg.sender === "SYSTEM") {
                return (
                  <div key={msg.id} className={styles.systemRow}>
                    <span className={styles.systemBadge}>{msg.text}</span>
                  </div>
                );
              }

              const isUser = msg.sender === "USER";
              const isStaff = msg.sender === "STAFF";

              return (
                <div
                  key={msg.id}
                  className={cn(
                    styles.messageGroup,
                    isUser ? styles.alignEnd : styles.alignStart
                  )}
                >
                  <div className={styles.senderRow}>
                    {!isUser && (
                      <span
                        className={cn(
                          styles.senderLabel,
                          isStaff ? styles.senderStaff : styles.senderAi
                        )}
                      >
                        {msg.senderName}
                      </span>
                    )}
                  </div>

                  <div
                    className={cn(
                      styles.bubble,
                      isUser
                        ? styles.bubbleUser
                        : isStaff
                        ? styles.bubbleStaff
                        : styles.bubbleAi
                    )}
                  >
                    {isUser ? msg.text : renderFormattedText(msg.text)}
                  </div>

                  {msg.suggestHandoff && !activeTicket && !handoffFormOpen && (
                    <button
                      type="button"
                      onClick={() => setHandoffFormOpen(true)}
                      className={styles.handoffPromptButton}
                    >
                      <Headset className={styles.iconSm} />
                      <span>Chuyển nhân viên CSKH ngay</span>
                    </button>
                  )}
                </div>
              );
            })}

            {isThinking && (
              <div className={styles.thinkingRow}>
                <div className={styles.thinkingBubble}>
                  <Sparkles className={styles.thinkingIcon} />
                  <span>Trợ lý AI đang kiểm tra thông tin...</span>
                </div>
              </div>
            )}

            {!activeTicket && !handoffFormOpen && aiMessages.length <= 2 && (
              <div className={styles.quickPrompts}>
                {QUICK_PROMPTS.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => sendMessage(prompt)}
                    className={styles.quickPromptChip}
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            )}

            {handoffFormOpen && !activeTicket && (
              <form
                onSubmit={handleConfirmHandoff}
                className={styles.handoffForm}
              >
                <div className={styles.handoffHeader}>
                  <div className={styles.handoffTitle}>
                    <UserCheck className={styles.iconBase} />
                    <span>Kết nối nhân viên CSKH</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setHandoffFormOpen(false)}
                    className={styles.handoffClose}
                  >
                    <X className={styles.iconSm} />
                  </button>
                </div>

                <p className={styles.handoffNote}>
                  Toàn bộ lịch sử chat sẽ được gửi kèm để nhân viên hỗ trợ bạn ngay mà không cần kể lại.
                </p>

                {!currentUser && (
                  <div className={styles.loginNotice}>
                    Bạn cần{" "}
                    <Link href="/login" className={styles.loginLink}>
                      đăng nhập
                    </Link>{" "}
                    để mở phiên chat với nhân viên CSKH và theo dõi ticket của mình.
                  </div>
                )}

                <div className={styles.handoffFields}>
                  <input
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Tên của bạn *"
                    className={styles.handoffInput}
                  />
                  <input
                    type="text"
                    required
                    value={customerTelegram}
                    onChange={(e) => setCustomerTelegram(e.target.value)}
                    placeholder="Telegram (@username hoặc SĐT) *"
                    className={styles.handoffInput}
                  />
                  <input
                    type="text"
                    value={orderCode}
                    onChange={(e) => setOrderCode(e.target.value)}
                    placeholder="Mã đơn hàng nếu có (VD: ORD-KT-...)"
                    className={cn(styles.handoffInput, styles.handoffInputMono)}
                  />
                </div>

                <Button
                  type="submit"
                  variant="primary"
                  size="sm"
                  disabled={!currentUser}
                  className={styles.handoffSubmit}
                  leftIcon={<Headset className={styles.iconSm} />}
                >
                  Xác nhận chuyển nhân viên ngay
                </Button>
              </form>
            )}

            {activeTicket?.status === "RESOLVED" && (
              <div className={styles.resolvedBanner}>
                <span className={styles.resolvedStatus}>
                  <CheckCircle2 className={styles.iconBase} />
                  Phiên hỗ trợ đã hoàn tất
                </span>
                <button
                  type="button"
                  onClick={handleResetSession}
                  className={styles.resetLink}
                >
                  Chat mới
                </button>
              </div>
            )}
          </div>

          {activeTicket && (
            <div className={styles.staffInfoStrip}>
              <a
                href={SHOP_CONFIG.telegramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.telegramStripLink}
              >
                <Send className={styles.iconXs} />
                Telegram: {SHOP_CONFIG.telegramUsername}
              </a>
              <Badge variant="success" size="sm">
                Đã nối NV CSKH
              </Badge>
            </div>
          )}

          <form
            onSubmit={(e) => {
              e.preventDefault();
              void sendMessage();
            }}
            className={styles.inputBar}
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
              className={styles.chatInput}
            />
            <button
              type="submit"
              disabled={
                !input.trim() ||
                isThinking ||
                activeTicket?.status === "RESOLVED"
              }
              aria-label="Gửi tin nhắn"
              className={styles.sendButton}
            >
              <Send className={styles.iconBase} />
            </button>
          </form>
        </div>
      )}

      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-label="Mở góc chat hỗ trợ AI & CSKH"
        className={styles.launcherButton}
      >
        <div className={styles.launcherOrb}>
          {isOpen ? (
            <X className={styles.launcherIcon} />
          ) : activeTicket ? (
            <Headset className={styles.launcherIcon} />
          ) : (
            <MessageSquare className={styles.launcherIcon} />
          )}
          <span className={styles.launcherDot} />
        </div>
        <div className={styles.launcherCopy}>
          <p className={styles.launcherTitle}>
            {activeTicket ? "CSKH đang hỗ trợ" : "Chat AI & CSKH"}
          </p>
          <p className={styles.launcherSubtitle}>
            {activeTicket ? activeTicket.id : "Trực tuyến 24/7"}
          </p>
        </div>
      </button>
    </div>
  );
}
