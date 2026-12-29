import React, { useCallback, useEffect, useRef, useState } from "react";
import { base44 } from "@/api/base44Client";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import Spinner from "@/components/common/Spinner";
import LoadError from "@/components/common/LoadError";
import ConversationListSkeleton from "@/components/chat/ConversationListSkeleton";
import EmptyState from "@/components/common/EmptyState";
import SignInPrompt from "@/components/common/SignInPrompt";
import ConversationRow from "@/components/chat/ConversationRow";
import RequestsList from "@/components/chat/RequestsList";
import useCurrentTrader from "@/hooks/useCurrentTrader";
import { haptic } from "@/lib/despia";
import { acknowledgeMessage, listConversations, otherIdOf, unreadFor } from "@/lib/chat";
import { getTradersByIds, listIncomingRequests, respondToRequest } from "@/lib/network";
import { MessageCircle } from "@/components/icons/IconMap";

export default function Messages() {
  const { user, trader, loading } = useCurrentTrader();
  const [rows, setRows] = useState(null);
  const [people, setPeople] = useState({});
  const [requests, setRequests] = useState([]);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const delivered = useRef(new Set());

  const loadRequests = useCallback(async () => {
    if (!trader?.id) return;
    const pending = await listIncomingRequests(trader.id);
    const byId = await getTradersByIds(pending.map((c) => c.requester_id));
    setRequests(
      pending.map((c) => ({ connection: c, trader: byId[c.requester_id] })).filter((r) => r.trader)
    );
  }, [trader?.id]);

  useEffect(() => {
    if (!trader?.id) return;
    let cancelled = false;
    const load = async () => {
      const conversations = await listConversations(trader.id).catch(() => null);
      if (cancelled) return;
      setFailed(!conversations);
      if (!conversations) return;
      setRows(conversations);
      for (const c of conversations) {
        if (c.last_sender_id === trader.id || !c.last_message_id || delivered.current.has(c.last_message_id)) continue;
        delivered.current.add(c.last_message_id);
        acknowledgeMessage(c.id, c.last_message_id).catch(() => delivered.current.delete(c.last_message_id));
      }
      const ids = [...new Set(conversations.map((c) => otherIdOf(c, trader.id)))];
      if (!cancelled) setPeople(await getTradersByIds(ids));
    };
    const loadAll = () => {
      load();
      loadRequests().catch(() => {});
    };
    loadAll();
    window.addEventListener("online", loadAll);
    const unsubscribe = base44.entities.Conversation.subscribe(load);
    return () => {
      cancelled = true;
      window.removeEventListener("online", loadAll);
      unsubscribe();
    };
  }, [trader?.id, loadRequests, attempt]);

  const respond = async (connection, status) => {
    await respondToRequest(connection.id, status);
    loadRequests();
  };

  if (loading) return <Spinner />;
  if (!user) return <SignInPrompt title="Log in to Gems24" description="Log in to chat with traders." />;
  if (!trader)
    return (
      <SignInPrompt
        title="Create your profile"
        description="You need a profile before you can network with traders."
        cta="Get started"
        to="/onboarding"
      />
    );
  if (rows === null && failed) return <LoadError title="Couldn't load your chats" onRetry={() => setAttempt((n) => n + 1)} />;
  if (rows === null) return <ConversationListSkeleton />;

  return (
    <div className="pt-5">
      <h1 className="px-4 text-[1.625rem] font-bold leading-tight">Chats</h1>

      <Tabs defaultValue="chats" className="mt-4" onValueChange={() => haptic("light")}>
        <TabsList className="mx-4 grid grid-cols-2" style={{ width: "calc(100% - 2rem)" }}>
          <TabsTrigger value="chats">Chats</TabsTrigger>
          <TabsTrigger value="requests">
            Requests{requests.length ? ` (${requests.length})` : ""}
          </TabsTrigger>
        </TabsList>

        <TabsContent value="chats" className="mt-4">
          {rows.length === 0 ? (
            <div className="px-4">
              <EmptyState
                icon={MessageCircle}
                title="No conversations yet"
                description="Tap Network on a listing or trader profile to start chatting."
              />
            </div>
          ) : (
            <div className="divide-y divide-border border-y border-border">
              {rows.map((c) => (
                <ConversationRow
                  key={c.id}
                  conversation={c}
                  other={people[otherIdOf(c, trader.id)]}
                  unread={unreadFor(c, trader.id)}
                />
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="requests" className="mt-4">
          <RequestsList requests={requests} onRespond={respond} />
        </TabsContent>
      </Tabs>
    </div>
  );
}