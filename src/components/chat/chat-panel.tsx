"use client";

import { MobileChatButton } from "./mobile-chat-button";
import { useCallback, useSyncExternalStore } from "react";
import { useChat } from "@/lib/hooks/use-chat";
import { ChatHeader } from "./chat-header";
import { MessageList } from "./message-list";
import { ChatInput } from "./chat-input";
import { cn } from "@/lib/utils";
import type { ChatSide } from "@/types/chat";

const desktopQuery = "(min-width: 64rem)";
function subscribeToViewport(notify: () => void) {
  const query = window.matchMedia(desktopQuery);
  query.addEventListener("change", notify);
  return () => query.removeEventListener("change", notify);
}

interface ChatPanelProps {
  orderId: string;
  side: ChatSide;
  orgId?: string;
  translationPrefix: "orders" | "orgOrders";
  className?: string;
}

export function ChatPanel({ orderId, side, orgId, translationPrefix, className }: ChatPanelProps) {
  const { sendMessage, sendTyping, markAsRead, loadMoreHistory, chatStatus, connectionStatus } = useChat(
    orderId,
    side,
    orgId,
  );

  const handleMessagesViewed = useCallback(
    (lastMessageId: string) => {
      markAsRead(lastMessageId);
    },
    [markAsRead],
  );

  // Keep one connection alive when the drawer closes or the viewport changes.
  const desktop = useSyncExternalStore(
    subscribeToViewport,
    () => window.matchMedia(desktopQuery).matches,
    () => false,
  );
  const panel = (
    <div
      className={cn(
        "flex h-full min-h-0 flex-col overflow-hidden rounded-xl border bg-background",
        className,
      )}
    >
      <ChatHeader connectionStatus={connectionStatus} translationPrefix={translationPrefix} />
      <MessageList
        currentSide={side}
        translationPrefix={translationPrefix}
        onLoadMore={loadMoreHistory}
        onMessagesViewed={handleMessagesViewed}
      />
      <ChatInput
        chatStatus={chatStatus}
        onSendMessage={sendMessage}
        onTyping={sendTyping}
        translationPrefix={translationPrefix}
      />
    </div>
  );

  if (!desktop) return <MobileChatButton translationPrefix={translationPrefix}>{panel}</MobileChatButton>;
  return <div className="sticky top-24 h-[clamp(420px,65dvh,740px)] min-w-0">{panel}</div>;
}
