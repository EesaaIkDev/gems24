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
import { toast } from "@/components/ui/use-toast";
import { useAuth } from "@/lib/AuthContext";
import { openAuthGate } from "@/lib/authGate";

/**
 * Request-and-accept network button. Tapping it sends a request that the other
 * trader has to accept — nobody is connected automatically. Once accepted the
 * same button opens the chat. Rendered through the shared Button, which maps
 * solid variants onto the kit's GlassButton (clear glass, tint 0).
 */
export default function NetworkButton({ viewerId, other, connection, context, className = "", size }) {
  const Button = GlassCapableButton;
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const [conn, setConn] = useState(connection ?? null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (connection !== undefined) setConn(connection);
    else if (viewerId && other?.id) getConnection(viewerId, other.id).then(setConn).catch(() => {});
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
      toast({ title: "Couldn't open the chat", description: "Check your connection and try again.", variant: "destructive" });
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
    try {
      setConn(await networkWith(viewerId, other));
    } catch {
      toast({ title: "Couldn't send your request", description: "Check your connection and try again.", variant: "destructive" });
    }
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
      variant={connected ? "default" : theirTurn ? "secondary" : "default"}
      size={size}
      className={className}
    >
      <Icon className="w-4 h-4" />
      {label}
    </Button>
  );
}