import { useCallback, useEffect, useRef, useState } from "react";
import { haptic } from "@/lib/despia";
import { inspectImageMetadata } from "@/lib/imageMeta";

let seq = 0;
const nextId = () => `m${Date.now().toString(36)}${(seq++).toString(36)}`;

/**
 * Manages a list of media items (photos or certificates) that upload in the
 * background. Items keep a local object-URL preview until the server URL
 * arrives, so the UI never blocks on the network.
 *
 * item = {
 *   id, name, type, size,
 *   file,            // File while we still need it (pending/error); dropped once ready
 *   preview,         // objectURL while uploading, then the remote file_url
 *   url,             // remote file_url once uploaded (null until then)
 *   status,          // 'uploading' | 'ready' | 'error'
 *   error,           // message when status === 'error'
 *   meta,            // extra per-item fields (cert lab/report/…)
 * }
 */
export default function useMediaItems({ validate, upload }) {
  const [items, setItems] = useState([]);
  const itemsRef = useRef(items);
  itemsRef.current = items;
  const uploadRef = useRef(upload);
  uploadRef.current = upload;

  const patch = useCallback((id, fields) => {
    setItems((list) => list.map((it) => (it.id === id ? { ...it, ...fields } : it)));
  }, []);

  const runUpload = useCallback(async (id, file) => {
    try {
      // Scan the original file's metadata in parallel with the upload. The scan
      // never blocks or fails the upload — it only annotates the item for review.
      inspectImageMetadata(file).then((ai) => {
        if (!ai?.flagged) return;
        setItems((list) =>
          list.map((it) =>
            it.id === id
              ? { ...it, meta: { ...(it.meta || {}), ai_flag: true, ai_reason: ai.reason || "" } }
              : it
          )
        );
      });
      const url = await uploadRef.current(file);
      setItems((list) =>
        list.map((it) =>
          it.id === id
            ? { ...it, url, preview: url, status: "ready", error: null, file: null }
            : it
        )
      );
      haptic("success");
    } catch (e) {
      setItems((list) =>
        list.map((it) =>
          it.id === id
            ? { ...it, status: "error", error: e?.message || "Upload failed", file }
            : it
        )
      );
      haptic("error");
    }
  }, []);

  const addFiles = useCallback(
    (fileList) => {
      const files = Array.from(fileList || []).filter(Boolean);
      if (!files.length) return;
      const accepted = [];
      const rejected = [];
      for (const file of files) {
        const err = validate ? validate(file) : null;
        if (err) rejected.push(err);
        else accepted.push(file);
      }
      if (rejected.length) {
        // Surface the first rejection reason; callers may also read `lastError`.
        setItems((list) => [
          ...list,
          {
            id: nextId(),
            name: "__error__",
            type: "",
            size: 0,
            file: null,
            preview: null,
            url: null,
            status: "error",
            error: rejected[0],
            meta: { transient: true },
          },
        ]);
      }
      if (!accepted.length) return;
      const created = accepted.map((file) => {
        const id = nextId();
        const item = {
          id,
          name: file.name || "photo",
          type: file.type || "",
          size: file.size || 0,
          file,
          preview: URL.createObjectURL(file),
          url: null,
          status: "uploading",
          error: null,
          meta: {},
        };
        // Kick the upload; state updates land asynchronously.
        queueMicrotask(() => runUpload(id, file));
        return item;
      });
      setItems((list) => [...list, ...created]);
      haptic("light");
      return created;
    },
    [validate, runUpload]
  );

  const retry = useCallback(
    (id) => {
      const it = itemsRef.current.find((x) => x.id === id);
      if (!it?.file) return;
      patch(id, { status: "uploading", error: null });
      runUpload(id, it.file);
    },
    [patch, runUpload]
  );

  const remove = useCallback((id) => {
    setItems((list) => {
      const it = list.find((x) => x.id === id);
      if (it?.preview && it.preview.startsWith("blob:")) URL.revokeObjectURL(it.preview);
      return list.filter((x) => x.id !== id);
    });
    haptic("light");
  }, []);

  const replace = useCallback(
    (id, file) => {
      const err = validate ? validate(file) : null;
      if (err) {
        patch(id, { status: "error", error: err });
        haptic("error");
        return;
      }
      setItems((list) =>
        list.map((it) => {
          if (it.id !== id) return it;
          if (it.preview?.startsWith("blob:")) URL.revokeObjectURL(it.preview);
          const next = {
            ...it,
            name: file.name || it.name,
            type: file.type || it.type,
            size: file.size || it.size,
            file,
            preview: URL.createObjectURL(file),
            url: null,
            status: "uploading",
            error: null,
            meta: { ...(it.meta || {}), replaced: true },
          };
          queueMicrotask(() => runUpload(id, file));
          return next;
        })
      );
      haptic("light");
    },
    [validate, patch, runUpload]
  );

  const move = useCallback((from, to) => {
    setItems((list) => {
      if (from === to || from < 0 || to < 0 || from >= list.length || to >= list.length) return list;
      const next = [...list];
      const [it] = next.splice(from, 1);
      next.splice(to, 0, it);
      return next;
    });
  }, []);

  /** Reorder by id; `to` is an index among real (non-transient) items. */
  const moveId = useCallback((id, to) => {
    setItems((list) => {
      const real = list.filter((it) => !it.meta?.transient);
      const from = real.findIndex((it) => it.id === id);
      if (from < 0 || to < 0 || to >= real.length || from === to) return list;
      const nextReal = [...real];
      const [it] = nextReal.splice(from, 1);
      nextReal.splice(to, 0, it);
      const transients = list.filter((x) => x.meta?.transient);
      return [...nextReal, ...transients];
    });
  }, []);

  const clearTransient = useCallback(() => {
    setItems((list) => list.filter((it) => !it.meta?.transient));
  }, []);

  const clearAll = useCallback(() => {
    setItems((list) => {
      list.forEach((it) => {
        if (it.preview?.startsWith("blob:")) URL.revokeObjectURL(it.preview);
      });
      return [];
    });
  }, []);

  // Revoke any remaining object URLs on unmount.
  useEffect(() => {
    return () => {
      itemsRef.current.forEach((it) => {
        if (it.preview?.startsWith("blob:")) URL.revokeObjectURL(it.preview);
      });
    };
  }, []);

  const ready = items.filter((it) => it.status === "ready" && it.url);
  // Transient validation-rejection rows are notices, not real uploads.
  const real = items.filter((it) => !it.meta?.transient);
  const pending = real.filter((it) => it.status === "uploading");
  const errored = real.filter((it) => it.status === "error");

  /** Compact serializable snapshot for the draft store. */
  const snapshot = useCallback(
    () =>
      items
        .filter((it) => !it.meta?.transient)
        .map((it) => ({
          id: it.id,
          name: it.name,
          type: it.type,
          size: it.size,
          status: it.status,
          url: it.url || null,
          file: it.url ? null : it.file || null,
          meta: it.meta || {},
        })),
    [items]
  );

  /** Rebuild items from a draft snapshot; pending blobs re-upload automatically. */
  const restore = useCallback(
    (saved) => {
      if (!Array.isArray(saved) || !saved.length) return;
      const rebuilt = saved
        .filter((s) => s && !s.meta?.transient)
        .map((s) => {
          if (s.url) {
            return {
              id: s.id || nextId(),
              name: s.name || "file",
              type: s.type || "",
              size: s.size || 0,
              file: null,
              preview: s.url,
              url: s.url,
              status: "ready",
              error: null,
              meta: s.meta || {},
            };
          }
          const file = s.file instanceof Blob ? new File([s.file], s.name || "file", { type: s.type || "" }) : null;
          const id = s.id || nextId();
          const item = {
            id,
            name: s.name || "file",
            type: s.type || "",
            size: s.size || 0,
            file,
            preview: file ? URL.createObjectURL(file) : null,
            url: null,
            status: file ? "uploading" : "error",
            error: file ? null : "Upload did not finish — please re-add this file.",
            meta: s.meta || {},
          };
          if (file) queueMicrotask(() => runUpload(id, file));
          return item;
        });
      setItems(rebuilt);
    },
    [runUpload]
  );

  return {
    items,
    addFiles,
    retry,
    remove,
    replace,
    move,
    moveId,
    patch,
    clearTransient,
    clearAll,
    snapshot,
    restore,
    ready,
    pending,
    errored,
    hasPending: pending.length > 0,
    hasErrors: errored.length > 0,
    count: items.filter((it) => !it.meta?.transient).length,
  };
}
