import { useCallback, useRef, useState } from "react";
import type { LlamaConfig, LlamaParams } from "../types";
import { llama } from "../utils/llama";

export function useLlamaStream(apiUrl: string = "http://localhost:8080") {
  const [text, setText] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const controllerRef = useRef<AbortController | null>(null);

  const streamCompletion = useCallback(
    async (prompt: string, options?: Partial<LlamaParams>) => {
      setText("");
      setError(null);
      setIsStreaming(true);

      controllerRef.current = new AbortController();

      const params: LlamaParams = {
        n_predict: options?.n_predict || 512,
        stream: true,
        temperature: options?.temperature,
        top_p: options?.top_p,
        stop: options?.stop,
        api_key: options?.api_key,
      };

      const config: LlamaConfig = {
        api_url: apiUrl,
        controller: controllerRef.current,
      };

      try {
        for await (const event of llama(prompt, params, config)) {
          if (event.data?.content) {
            setText((prev) => prev + event.data?.content);
          }
          if (event.error) {
            throw new Error(event.error.message);
          }
          if (event.data?.stop) {
            break;
          }
        }
        setIsStreaming(false);
      } catch (err) {
        setError(err as Error);
        setIsStreaming(false);
        console.error("Error streaming:", err);
      }
    },
    [apiUrl],
  );

  const abort = useCallback(() => {
    if (controllerRef.current) {
      controllerRef.current.abort();
      setIsStreaming(false);
    }
  }, []);

  const reset = useCallback(() => {
    setText("");
    setError(null);
    setIsStreaming(false);
  }, []);

  return { text, isStreaming, error, streamCompletion, abort, reset };
}
