import { describe, expect, it, vi } from "vitest";
import { createStore, PROGRESS_KEY } from "../../src/store.js";

function fakeLocal({ quota = Infinity } = {}) {
  const data = new Map();
  return {
    data,
    getItem: (k) => (data.has(k) ? data.get(k) : null),
    setItem: (k, v) => {
      if (k !== "__kibitz_probe__" && String(v).length > quota) throw new Error("QuotaExceededError");
      data.set(k, String(v));
    },
    removeItem: (k) => data.delete(k),
  };
}

function fakeHost() {
  const data = new Map();
  return {
    data,
    get: async (k) => (data.has(k) ? { value: data.get(k) } : null),
    set: async (k, v) => void data.set(k, v),
    delete: async (k) => void data.delete(k),
  };
}

describe("store", () => {
  it("prefers localStorage", () => {
    const localStorage = fakeLocal();
    const store = createStore({ localStorage, storage: fakeHost() });
    expect(store.mode()).toBe("local");
    expect(store.save({ v: 1, a: [1, 2] })).toBe(true);
    expect(JSON.parse(localStorage.data.get(PROGRESS_KEY))).toEqual({ v: 1, a: [1, 2] });
    const cb = vi.fn();
    store.load(cb);
    expect(cb).toHaveBeenCalledWith({ v: 1, a: [1, 2] });
    store.clear();
    store.load(cb);
    expect(cb).toHaveBeenLastCalledWith(null);
  });

  it("keeps keys apart", () => {
    const store = createStore({ localStorage: fakeLocal() });
    store.save({ x: 1 }, "a");
    store.save({ x: 2 }, "b");
    const got = {};
    store.load((v) => (got.a = v), "a");
    store.load((v) => (got.b = v), "b");
    expect(got).toEqual({ a: { x: 1 }, b: { x: 2 } });
  });

  it("reports a refused write but keeps the value for this session", () => {
    const store = createStore({ localStorage: fakeLocal({ quota: 10 }) });
    expect(store.save({ long: "x".repeat(100) })).toBe(false);
  });

  it("falls back to the host API when localStorage throws", async () => {
    const storage = fakeHost();
    const store = createStore({
      get localStorage() {
        throw new Error("SecurityError");
      },
      storage,
    });
    expect(store.mode()).toBe("host");
    store.save({ v: 2 });
    await Promise.resolve();
    const value = await new Promise((resolve) => store.load(resolve));
    expect(value).toEqual({ v: 2 });
    expect(store.label()).toMatch(/Claude/);
  });

  it("works in memory when nothing else does", () => {
    const store = createStore({});
    expect(store.mode()).toBe("memory");
    store.save({ v: 3 });
    let got;
    store.load((v) => (got = v));
    expect(got).toEqual({ v: 3 });
    expect(store.label()).toMatch(/not saved/);
  });

  it("loads unreadable data as null", () => {
    const localStorage = fakeLocal();
    localStorage.data.set(PROGRESS_KEY, "{not json");
    let got = "unset";
    createStore({ localStorage }).load((v) => (got = v));
    expect(got).toBeNull();
    localStorage.data.set(PROGRESS_KEY, "42");
    createStore({ localStorage }).load((v) => (got = v));
    expect(got).toBeNull();
  });
});
