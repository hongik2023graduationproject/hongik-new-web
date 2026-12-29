import { afterEach, describe, expect, it, vi } from 'vitest';
import {
    isWasmRuntimeAvailable,
    isWasmSupported,
    isWorkerSupported,
    loadInterpreter,
} from './index';
import type { WorkerRequest } from './types';

describe('@hongik/wasm exports', () => {
    it('environment-detection helpers are callable and return booleans', () => {
        // We don't assert the value (depends on the test environment) — only
        // that they don't throw and return the right type. Catches refactors
        // that accidentally remove or rename the helpers.
        expect(typeof isWasmSupported()).toBe('boolean');
        expect(typeof isWorkerSupported()).toBe('boolean');
        expect(typeof isWasmRuntimeAvailable()).toBe('boolean');
    });

    it('isWasmRuntimeAvailable === isWasmSupported && isWorkerSupported', () => {
        expect(isWasmRuntimeAvailable()).toBe(isWasmSupported() && isWorkerSupported());
    });

    it('loadInterpreter rejects when WASM runtime is unavailable in this env', async () => {
        // In Node (no DOM Worker), loadInterpreter should fast-fail with a
        // descriptive Korean error rather than hang or crash.
        if (isWasmRuntimeAvailable()) return; // skip when actually available
        await expect(loadInterpreter()).rejects.toThrow(/WASM 런타임을 사용할 수 없습니다/);
    });
});

describe('loadInterpreter 준비 운동', () => {
    afterEach(() => {
        vi.useRealTimers();
        vi.unstubAllGlobals();
    });

    async function loadWithFakeWorker() {
        vi.useFakeTimers();
        const requests: string[] = [];
        class FakeWorker {
            onmessage: ((event: { data: unknown }) => void) | null = null;
            postMessage({ id, type }: WorkerRequest): void {
                requests.push(type);
                queueMicrotask(() => this.onmessage?.({ data: { id, type, success: true, result: '{}' } }));
            }
            terminate(): void {}
        }
        vi.stubGlobal('Worker', FakeWorker);
        return { interpreter: await loadInterpreter(), requests };
    }

    it('불러온 뒤 쉬는 사이에 인터프리터를 두 번 부른다', async () => {
        const { requests } = await loadWithFakeWorker();
        expect(requests).toEqual(['init']);
        await vi.runAllTimersAsync();
        expect(requests).toEqual(['init', 'getTokens', 'getTokens']);
    });

    it('그 전에 끝낸 인터프리터는 부르지 않는다', async () => {
        const { interpreter, requests } = await loadWithFakeWorker();
        interpreter.dispose();
        await vi.runAllTimersAsync();
        expect(requests).toEqual(['init']);
    });
});
