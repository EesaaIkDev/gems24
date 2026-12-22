import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Check, Clock, MessageCircle, UserPlus } from "@/components/icons/IconMap";
import { Button as GlassCapableButton } from "@/components/ui/button";
import { findOrCreateConversation } from "@/lib/chat";
import {
  canMessage,
  getConnection,
  isAwaitingMyApproval,
  isAwaitingTheirApproval,
  networkWith,
} from "@/lib/network";
import { haptic } from "@/lib/despia";
import { useAuth } from "@/lib/AuthContext";
import { openAuthGate } from "@/lib/authGate";

/**
 * Request-and-accept network button. Tapping it sends a request that the other
 * trader has to accept — nobody is connected automatically. Once accepted the
 * same button opens the chat.
 */
// `flat`: a solid button without the WebGL glass layer — for long scrolling lists like the feed,
// where many live glass canvases repaint during scroll and can bleed into neighbouring cards.
// Styles are spelled out (not via buttonVariants) so no glass/backdrop utility can leak in.
const FLAT_VARIANT_STYLES = {
  default: "bg-[oklch(63%_0.153_153)] text-white hover:opacity-95 dark:text-[oklch(17.39%_0.0041_286)]",
  secondary: "border border-border bg-card text-foreground hover:bg-secondary",
};
const FLAT_SIZE_STYLES = {
  default: "h-12 px-5",
  sm: "h-10 px-3.5 text-sm",
  lg: "h-12 px-8",
  icon: "h-11 w-11",
};
function FlatButton({ variant = "default", size = "default", className = "", ...props }) {
  return (
    <button
      className={`rounded-lg font-heading inline-flex items-center justify-center gap-2 whitespace-nowrap text-[15px] font-semibold transition-[transform,background-color,border-color,opacity] duration-200 active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 ${FLAT_VARIANT_STYLES[variant] || FLAT_VARIANT_STYLES.default} ${FLAT_SIZE_STYLES[size] || FLAT_SIZE_STYLES.default} ${className}`}
      {...props}
    />
  );
}

export default function NetworkButton({ viewerId, other, connection, context, className = "", size, flat = false }) {
  const Button = flat ? FlatButton : GlassCapableButton;
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const [conn, setConn] = useState(connection ?? null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (connection !== undefined) setConn(connection);
    else if (viewerId && other?.id) getConnection(viewerId, other.id).then(setConn);
  }, [connection, viewerId, other?.id]);

  // Guests see the button; tapping it opens the sign-in sheet.
  if (!viewerId && !isAuthenticated && other?.id)
    return (
      <Button type="button" onClick={() => openAuthGate({ intent: "network" })} size={size} className={className} variant="default">
        <UserPlus className="w-4 h-4" />
        Request to network
      </Button>
    );
  if (!viewerId || !other?.id || viewerId === other.id) return null;

  const connected = canMessage(conn);
  const theirTurn = isAwaitingTheirApproval(conn, viewerId);
  const myTurn = isAwaitingMyApproval(conn, viewerId);

  const openChat = async () => {
    setBusy(true);
    try {
      const conversation = await findOrCreateConversation(other.id, context);
      navigate(`/messages/${conversation.id}`);
    } catch {
      setBusy(false);
    }
  };

  const onClick = async () => {
    haptic("heavy");
    if (connected) return openChat();
    // Pending either way: nothing to do here. Incoming requests are answered
    // from the Requests tab in Chats.
    if (theirTurn) return;
    if (myTurn) return navigate("/messages");
    setBusy(true);
    const created = await networkWith(viewerId, other);
    setConn(created);
    setBusy(false);
  };

  const { Icon, label } = connected
    ? { Icon: MessageCircle, label: "Message" }
    : myTurn
      ? { Icon: Check, label: "Respond to request" }
      : theirTurn
        ? { Icon: Clock, label: "Request sent" }
        : { Icon: UserPlus, label: "Request to network" };

  return (
    <Button
      type="button"
      onClick={onClick}
      disabled={busy || theirTurn}
      variant={flat ? (connected ? "default" : theirTurn ? "secondary" : "default") : (connected ? "default" : theirTurn ? "secondary" : "default")}
      size={size}
      className={className}
    >
      <Icon className="w-4 h-4" />
      {label}
    </Button>
  );
}