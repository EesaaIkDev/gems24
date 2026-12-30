import axios from "axios";
import { appParams } from "@/lib/app-params";

/* Watches every request to Gems24: none may hang forever, and the app notices
   when the server can't be reached even though the phone says it's online. */
const READ_TIMEOUT = 20_000;
const WRITE_TIMEOUT = 45_000;
const PROBE_EVERY = 15_000;
const FAILS_BEFORE_WARNING = 2;

const listeners = new Set();
let reachable = true;
let fails = 0;
let probe = null;

export function subscribeReachable(fn) {
  listeners.add(fn);
  fn(reachable);
  return () => listeners.delete(fn);
}

function setReachable(next) {
  if (next === reachable) return;
  reachable = next;
  listeners.forEach((fn) => fn(next));
  clearInterval(probe);
  if (next) window.dispatchEvent(new Event("online"));
  else probe = setInterval(checkServer, PROBE_EVERY);
}

function record(ok) {
  fails = ok ? 0 : fails + 1;
  if (ok) setReachable(true);
  else if (fails >= FAILS_BEFORE_WARNING) setReachable(false);
}

// HEAD skips the service worker, so a cached copy can't pass for a live server.
function checkServer() {
  fetch(`/api/apps/public/prod/public-settings/by-id/${appParams.appId}`, {
    method: "HEAD",
    cache: "no-store",
    signal: AbortSignal.timeout(10_000),
  })
    .then(() => record(true))
    .catch(() => {});
}

let inFlight = 0;
export const requestsInFlight = () => inFlight;

const baseAdapter = axios.defaults.adapter;

axios.defaults.adapter = async (config) => {
  if (!config.timeout && !(config.data instanceof FormData)) {
    config.timeout = (config.method || "get").toLowerCase() === "get" ? READ_TIMEOUT : WRITE_TIMEOUT;
  }
  inFlight++;
  try {
    const response = await axios.getAdapter(baseAdapter, config)(config);
    // Hotel and airport Wi-Fi answer with their own login page instead of ours.
    if (typeof response.data === "string" && /^\s*<(!doctype|html)/i.test(response.data)) {
      throw new axios.AxiosError("Gems24 can't be reached on this network", "ERR_NETWORK", config);
    }
    record(!response.headers?.["x-from-cache"]);
    return response;
  } catch (error) {
    if (error.code !== "ERR_CANCELED") record(!!error.response);
    if (error.response?.status === 401 && appParams.token) window.dispatchEvent(new Event("session:check"));
    throw error;
  } finally {
    inFlight--;
  }
};