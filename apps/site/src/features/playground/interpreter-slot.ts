import type { HongIkInterpreter } from "@hongik/wasm";

export interface InterpreterSlot {
  preload: () => void;
  acquire: () => Promise<HongIkInterpreter>;
  discard: () => void;
}

export function createInterpreterSlot(load: () => Promise<HongIkInterpreter>): InterpreterSlot {
  let current: Promise<HongIkInterpreter> | null = null;

  function acquire(): Promise<HongIkInterpreter> {
    if (current) return current;
    const loading = load();
    current = loading;
    loading.catch(() => {
      if (current === loading) current = null;
    });
    return loading;
  }

  function preload(): void {
    acquire().catch(() => undefined);
  }

  function discard(): void {
    const discarded = current;
    current = null;
    discarded?.then(
      (interpreter) => interpreter.dispose(),
      () => undefined,
    );
  }

  return { preload, acquire, discard };
}
