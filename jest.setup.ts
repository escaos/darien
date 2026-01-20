import "@testing-library/jest-dom";

// Polyfill TextEncoder/TextDecoder for Node test environment (needed by jose)
import { TextDecoder, TextEncoder } from "node:util";

// Assign only when missing to avoid clobbering env-provided implementations
if (globalThis.TextEncoder === undefined) {
  (globalThis as unknown as { TextEncoder: typeof TextEncoder }).TextEncoder = TextEncoder;
}
if (globalThis.TextDecoder === undefined) {
  (globalThis as unknown as { TextDecoder: typeof TextDecoder }).TextDecoder = TextDecoder;
}
