import React, { useRef, useState } from "react";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Send } from "@/components/icons/IconMap";
import useErrorHaptic from "@/hooks/useErrorHaptic";
import { haptic } from "@/lib/despia";
import FormattingToolbar from "@/components/chat/FormattingToolbar";
import formatSelection from "@/components/chat/formatSelection";
import AttachPhotoButton from "@/components/chat/AttachPhotoButton";
import { base44 } from "@/api/base44Client";
import { GlassLayer } from "@/components/liquid-glass/glass-layer";

export default function MessageComposer({ onSend, canAttach = false }) {
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [focused, setFocused] = useState(false);
  const [error, setError] = useState("");
  const ref = useRef(null);
  useErrorHaptic(error);
  // Resending the same content reuses its key, so the server never posts it twice.
  const attempt = useRef(null);
  const keyFor = (content) => {
    if (attempt.current?.content !== content) attempt.current = { content, key: crypto.randomUUID() };
    return attempt.current.key;
  };

  const submit = async (e) => {
    e?.preventDefault();
    const value = text.trim();
    if (!value || busy) return;
    haptic("heavy");
    setBusy(true);
    setError("");
    try {
      await onSend(value, undefined, keyFor(value));
      attempt.current = null;
      setText("");
    } catch {
      setError("Message couldn't be sent. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  const sendPhoto = async (file) => {
    if (!file || busy) return;
    setBusy(true);
    setError("");
    try {
      const { file_uri } = await base44.integrations.Core.UploadPrivateFile({ file });
      await onSend("", file_uri, keyFor(`photo:${file.name}:${file.size}:${file.lastModified}`));
      attempt.current = null;
    } catch {
      setError("Photo couldn't be sent. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  const apply = (f) => {
    const el = ref.current;
    const result = formatSelection(text, el.selectionStart, el.selectionEnd, f);
    setText(result.value);
    requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(result.start, result.end);
    });
  };

  const onKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) submit(e);
  };

  return (
    <form
      onSubmit={submit}
      onFocusCapture={() => setFocused(true)}
      onBlurCapture={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setFocused(false); }}
      data-glass-host=""
      className="glass-frost shrink-0 rounded-none border-x-0 border-b-0 px-3 py-2 shadow-none"
      style={{ paddingLeft: "calc(var(--safe-left) + 0.75rem)", paddingRight: "calc(var(--safe-right) + 0.75rem)" }}
    >
      <GlassLayer material="tinted" tint={0.4} swell={false} />
      <div className="max-w-6xl mx-auto">
        {focused && <FormattingToolbar onApply={apply} />}
        {error && <p role="alert" className="pb-2 text-xs text-destructive">{error}</p>}
        <div className="flex items-end gap-2">
          {canAttach && <AttachPhotoButton disabled={busy} onPick={sendPhoto} />}
          <Textarea
            ref={ref}
            aria-label="Message"
            disabled={busy}
            rows={1}
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={onKeyDown}
            enterKeyHint="send"
            placeholder="Write a message…"
            className="min-h-11 max-h-36 flex-1 min-w-0 resize-none rounded-[1.375rem] border-border bg-card px-4 py-2.5 text-base"
          />
          <Button type="submit" size="icon" aria-label="Send" className="h-11 w-11 shrink-0 rounded-full" disabled={!text.trim() || busy}>
            <Send className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </form>
  );
}