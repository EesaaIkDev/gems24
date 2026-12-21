import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Check, Clock, MessageCircle, UserPlus } from "@/components/icons/IconMap";
import { Button as GlassCapableButton, buttonVariants } from "@/components/ui/button";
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
function FlatButton({ variant, size, className, ...props }) {
  return <button className={buttonVariants({ variant, size, className })} {...props} />;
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