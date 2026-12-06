/* Persistent storage. Three tiers, tried in order, each guarded so a blocked
   API can never break the app:
     local  - window.localStorage (a normal browser, or the file opened from disk)
     host   - window.storage, the async key-value API of the Claude artifact host
     memory - nothing persists; the session still works
   Course progress and fetched games live under separate keys. Values are
   JSON; anything unreadable loads as null rather than throwing. */

export const PROGRESS_KEY = "kibitz.progress.v1";

function parse(raw) {
  if (!raw) return null;
  try {
    const o = JSON.parse(raw);
    return o && typeof o === "object" ? o : null;
  } catch {
    return null;
  }
}

function canUseLocal(env) {
  try {
    const probe = "__kibitz_probe__";
    env.localStorage.setItem(probe, "1");
    env.localStorage.removeItem(probe);
    return true;
  } catch {
    return false; // missing, disabled, or a privacy mode that throws on write
  }
}

function hasHost(env) {
  try {
    return !!(env.storage && typeof env.storage.get === "function");
  } catch {
    return false; // a sandbox can make even reading the property throw
  }
}

export function createStore(env = globalThis) {
  const mode = canUseLocal(env) ? "local" : hasHost(env) ? "host" : "memory";
  const mem = {};

  /** Returns false when the browser refused the write (full, most likely);
      the value is still kept in memory for this session. */
  function save(obj, key = PROGRESS_KEY) {
    let json;
    try {
      json = JSON.stringify(obj);
    } catch {
      return false;
    }
    mem[key] = json;
    try {
      if (mode === "local") env.localStorage.setItem(key, json);
      else if (mode === "host") env.storage.set(key, json).catch(() => {});
    } catch {
      return false;
    }
    return true;
  }

  /** Calls cb with the stored object, or null. Always asynchronous-safe:
      the host tier answers later, the others straight away. */
  function load(cb, key = PROGRESS_KEY) {
    if (mode === "local") {
      let raw = null;
      try {
        raw = env.localStorage.getItem(key);
      } catch {
        // unreadable storage behaves as empty
      }
      cb(parse(raw));
      return;
    }
    if (mode === "host") {
      let answered = false;
      const once = (v) => {
        if (!answered) {
          answered = true;
          cb(v);
        }
      };
      try {
        env.storage
          .get(key)
          .then((r) => once(parse(r && r.value)))
          .catch(() => once(null));
      } catch {
        once(null);
      }
      return;
    }
    cb(parse(mem[key]));
  }

  function clear(key = PROGRESS_KEY) {
    delete mem[key];
    try {
      if (mode === "local") env.localStorage.removeItem(key);
      else if (mode === "host") env.storage.delete(key).catch(() => {});
    } catch {
      // nothing to clear in storage we cannot reach
    }
  }

  function label() {
    if (mode === "local") return "saved in this browser";
    if (mode === "host") return "saved to your Claude session";
    return "not saved (this browser blocks storage)";
  }

  return { save, load, clear, label, mode: () => mode };
}

export const Store = createStore(typeof window === "undefined" ? {} : window);
