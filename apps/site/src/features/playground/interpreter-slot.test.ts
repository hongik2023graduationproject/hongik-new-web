import type { HongIkInterpreter } from "@hongik/wasm";
import { describe, expect, it, vi } from "vitest";
import { createInterpreterSlot } from "./interpreter-slot";

function fakeInterpreter(): HongIkInterpreter {
  return {
    execute: vi.fn(),
    getTokens: vi.fn(),
    reset: vi.fn(),
    writeFile: vi.fn(),
    readFile: vi.fn(),
    fileExists: vi.fn(),
    deleteFile: vi.fn(),
    dispose: vi.fn(),
  };
}

function deferred<T>() {
  let resolve!: (value: T) => void;
  let reject!: (reason: unknown) => void;
  const promise = new Promise<T>((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
}

describe("createInterpreterSlot", () => {
  it("shares the preload with a run that starts before it finishes, so only one Worker is made", async () => {
    const loading = deferred<HongIkInterpreter>();
    const load = vi.fn(() => loading.promise);
    const slot = createInterpreterSlot(load);
    slot.preload();
    const acquired = slot.acquire();
    const interpreter = fakeInterpreter();
    loading.resolve(interpreter);
    expect(await acquired).toBe(interpreter);
    expect(load).toHaveBeenCalledTimes(1);
  });

  it("does not start a second load when the preload comes after a run", async () => {
    const load = vi.fn(async () => fakeInterpreter());
    const slot = createInterpreterSlot(load);
    const acquired = slot.acquire();
    slot.preload();
    await acquired;
    expect(load).toHaveBeenCalledTimes(1);
  });

  it("disposes a discarded interpreter and loads a fresh one next time", async () => {
    const first = fakeInterpreter();
    const second = fakeInterpreter();
    const slot = createInterpreterSlot(vi.fn().mockResolvedValueOnce(first).mockResolvedValueOnce(second));
    await slot.acquire();
    slot.discard();
    await vi.waitFor(() => expect(first.dispose).toHaveBeenCalled());
    expect(await slot.acquire()).toBe(second);
  });

  it("disposes an interpreter discarded while it was still loading", async () => {
    const loading = deferred<HongIkInterpreter>();
    const slot = createInterpreterSlot(() => loading.promise);
    const acquired = slot.acquire();
    slot.discard();
    const interpreter = fakeInterpreter();
    loading.resolve(interpreter);
    await acquired;
    await vi.waitFor(() => expect(interpreter.dispose).toHaveBeenCalled());
  });

  it("loads again after a failed load", async () => {
    const interpreter = fakeInterpreter();
    const slot = createInterpreterSlot(vi.fn().mockRejectedValueOnce(new Error("offline")).mockResolvedValue(interpreter));
    await expect(slot.acquire()).rejects.toThrow("offline");
    expect(await slot.acquire()).toBe(interpreter);
  });

  it("keeps a failed preload from poisoning the next run", async () => {
    const interpreter = fakeInterpreter();
    const slot = createInterpreterSlot(vi.fn().mockRejectedValueOnce(new Error("offline")).mockResolvedValue(interpreter));
    slot.preload();
    await vi.waitFor(async () => expect(await slot.acquire()).toBe(interpreter));
  });
});
