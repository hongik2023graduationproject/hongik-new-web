import type { WorkerRequest, WorkerRequestPayload, WorkerResponse } from './types';

export interface WasmExecutionResult {
    stdout: string;
    stderr: string;
    exitCode: number;
    executionTime: number;
    /** 프로그램이 마지막에 남긴 값을 적은 글. 남긴 값이 없으면 `없음`이다. */
    value: string | null;
    /** 실행 전 타입 검사에서 찾은 문제. 실행을 막지는 않는다. */
    warnings: TypeWarning[];
}

export interface TypeWarning {
    line: number;
    code: string;
    message: string;
}

export interface HongIkInterpreter {
    execute(code: string, options?: ExecuteOptions): Promise<WasmExecutionResult>;
    getTokens(code: string): Promise<TokenInfo[]>;
    reset(): Promise<void>;
    writeFile(path: string, content: string): Promise<void>;
    readFile(path: string): Promise<string>;
    fileExists(path: string): Promise<boolean>;
    deleteFile(path: string): Promise<void>;
    dispose(): void;
}

export interface ExecuteOptions {
    timeoutMs?: number;
    /** `입력`이 한 줄씩 읽을 글 */
    input?: string;
}

export interface TokenInfo {
    type: string;
    value: string;
    line: number;
    semanticType: string;
}

interface ExecuteResultJson {
    success: boolean;
    output: string;
    result?: string | null;
    warnings?: TypeWarning[];
    error?: {
        type: string;
        typeCode: number;
        message: string;
        location: {
            line: number;
            column: number;
            endLine: number;
            endColumn: number;
        };
        code?: string;
        suggestion?: string;
    };
}

interface TokensResultJson {
    tokens?: TokenInfo[];
    success?: boolean;
    error?: string;
    errorLine?: number;
}

function parseExecuteResult(raw: string): ExecuteResultJson {
    let parsed: unknown;
    try {
        parsed = JSON.parse(raw);
    } catch {
        throw new Error('인터프리터 응답을 파싱할 수 없습니다');
    }
    if (typeof parsed !== 'object' || parsed === null || typeof (parsed as Record<string, unknown>)['success'] !== 'boolean') {
        throw new Error('인터프리터 응답 형식이 올바르지 않습니다');
    }
    return parsed as ExecuteResultJson;
}

function parseTokensResult(raw: string): TokensResultJson {
    let parsed: unknown;
    try {
        parsed = JSON.parse(raw);
    } catch {
        return { tokens: [] };
    }
    if (typeof parsed !== 'object' || parsed === null) {
        return { tokens: [] };
    }
    return parsed as TokensResultJson;
}

export function isWasmSupported(): boolean {
    try {
        if (typeof WebAssembly !== 'object') return false;
        const bytes = new Uint8Array([0x00, 0x61, 0x73, 0x6d, 0x01, 0x00, 0x00, 0x00]);
        const module = new WebAssembly.Module(bytes);
        return module instanceof WebAssembly.Module;
    } catch {
        return false;
    }
}

export function isWorkerSupported(): boolean {
    return typeof Worker !== 'undefined';
}

export function isWasmRuntimeAvailable(): boolean {
    return isWasmSupported() && isWorkerSupported();
}

function createPendingRequest<T>(): {
    promise: Promise<T>;
    resolve: (value: T) => void;
    reject: (reason: unknown) => void;
} {
    let resolve!: (value: T) => void;
    let reject!: (reason: unknown) => void;
    const promise = new Promise<T>((res, rej) => {
        resolve = res;
        reject = rej;
    });
    return { promise, resolve, reject };
}

const WARM_UP_DELAY_MS = 500;

export async function loadInterpreter(
    workerUrl: string = '/hongik-worker.js',
    wasmUrl?: string,
): Promise<HongIkInterpreter> {
    if (!isWasmRuntimeAvailable()) {
        throw new Error(
            'WASM 런타임을 사용할 수 없습니다. ' +
            (!isWasmSupported() ? 'WebAssembly를 지원하지 않는 브라우저입니다.' : 'Web Worker를 지원하지 않는 환경입니다.'),
        );
    }

    const worker = new Worker(workerUrl);
    const pending = new Map<number, { resolve: (v: unknown) => void; reject: (r: unknown) => void }>();
    let requestId = 0;
    let isDisposed = false;
    let isCrashed = false;

    function rejectAll(reason: string): void {
        for (const [, handler] of pending) {
            handler.reject(new Error(reason));
        }
        pending.clear();
    }

    worker.onmessage = (e: MessageEvent<WorkerResponse>) => {
        const { id } = e.data;
        const handler = pending.get(id);
        if (!handler) return;
        pending.delete(id);

        if (e.data.type === 'error') {
            handler.reject(new Error(e.data.message));
        } else {
            handler.resolve(e.data);
        }
    };

    worker.onerror = (e) => {
        isCrashed = true;
        rejectAll(`Worker 오류: ${e.message}`);
    };

    function send<T extends WorkerResponse>(req: WorkerRequestPayload): Promise<T> {
        if (isDisposed) {
            return Promise.reject(new Error('인터프리터가 종료되었습니다.'));
        }
        if (isCrashed) {
            return Promise.reject(new Error('Worker가 비정상 종료되었습니다. 페이지를 새로고침해주세요.'));
        }
        const id = ++requestId;
        const { promise, resolve, reject } = createPendingRequest<T>();
        pending.set(id, { resolve: resolve as (v: unknown) => void, reject });
        const fullRequest: WorkerRequest = { ...req, id };
        worker.postMessage(fullRequest);
        return promise;
    }

    await send<WorkerResponse & { type: 'init' }>({ type: 'init', wasmUrl });

    // Safari는 불러온 뒤 1초쯤 지나서 두 번째로 부를 때 1초를 멈춘다. 그 전에 두 번 불러 두면 멈추지 않는다.
    setTimeout(() => {
        for (let i = 0; i < 2; i++) send({ type: 'getTokens', code: '' }).catch(() => undefined);
    }, WARM_UP_DELAY_MS);

    return {
        async execute(code: string, options?: ExecuteOptions): Promise<WasmExecutionResult> {
            const startTime = performance.now();

            const resp = await send<WorkerResponse & { type: 'execute'; result: string }>({
                type: 'execute',
                code,
                timeoutMs: options?.timeoutMs,
                input: options?.input,
            });

            const executionTime = performance.now() - startTime;
            const parsed = parseExecuteResult(resp.result);

            return {
                stdout: parsed.output ?? '',
                stderr: parsed.error ? parsed.error.message : '',
                exitCode: parsed.success ? 0 : 1,
                executionTime,
                value: parsed.result ?? null,
                warnings: parsed.warnings ?? [],
            };
        },

        async getTokens(code: string): Promise<TokenInfo[]> {
            const resp = await send<WorkerResponse & { type: 'getTokens'; result: string }>({
                type: 'getTokens',
                code,
            });

            const parsed = parseTokensResult(resp.result);
            return parsed.tokens ?? [];
        },

        async reset(): Promise<void> {
            await send({ type: 'reset' });
        },

        async writeFile(path: string, content: string): Promise<void> {
            await send({ type: 'writeFile', path, content });
        },

        async readFile(path: string): Promise<string> {
            const resp = await send<WorkerResponse & { type: 'readFile'; result: string }>({
                type: 'readFile',
                path,
            });
            return resp.result;
        },

        async fileExists(path: string): Promise<boolean> {
            const resp = await send<WorkerResponse & { type: 'fileExists'; result: boolean }>({
                type: 'fileExists',
                path,
            });
            return resp.result;
        },

        async deleteFile(path: string): Promise<void> {
            await send({ type: 'deleteFile', path });
        },

        dispose(): void {
            isDisposed = true;
            worker.terminate();
            rejectAll('인터프리터가 종료되었습니다.');
        },
    };
}

export type { WorkerRequest, WorkerResponse } from './types';
