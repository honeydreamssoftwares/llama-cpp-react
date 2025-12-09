import type {
  LlamaCompletionParams,
  LlamaConfig,
  LlamaEventData,
  LlamaEventError,
  LlamaParams,
  LlamaSSEEvent,
  ParsedValue,
} from "../types";

export async function* llama(
  prompt: string,
  params: LlamaParams,
  config: LlamaConfig = {},
): AsyncGenerator<LlamaSSEEvent, string, undefined> {
  const controller = config.controller ?? new AbortController();
  const api_url = config.api_url ?? "http://localhost:8080";

  const completionParams: LlamaCompletionParams = {
    ...params,
    prompt,
  };

  const response = await fetch(`${api_url}/completion`, {
    method: "POST",
    body: JSON.stringify(completionParams),
    headers: {
      Connection: "keep-alive",
      "Content-Type": "application/json",
      Accept: "text/event-stream",
      ...(params.api_key ? { Authorization: `Bearer ${params.api_key}` } : {}),
    },
    signal: controller.signal,
  });

  if (response.body === null) {
    return "No response";
  }
  const reader = response.body.getReader();
  const decoder = new TextDecoder();

  let content = "";
  let leftover = "";

  try {
    let cont = true;

    while (cont) {
      const result = await reader.read();
      if (result.done) {
        break;
      }

      const text = leftover + decoder.decode(result.value);
      const endsWithLineBreak = text.endsWith("\n");
      const lines = text.split("\n");

      if (!endsWithLineBreak) {
        leftover = lines.pop() ?? "";
      } else {
        leftover = "";
      }

      for (const line of lines) {
        const match = /^(\S+):\s(.*)$/.exec(line);
        if (match) {
          let key = match[1];
          const value: ParsedValue = match[2];

          const event: Partial<LlamaSSEEvent> = {};
          if (key === "data" || key === "error") {
            try {
              if (value) {
                event[key] = JSON.parse(value);
              }
            } catch {
              event[key] = value as unknown as LlamaEventData & LlamaEventError;
            }
          } else {
            if (!key) {
              key = "0";
            }
            event[key] = value;
          }

          if (key === "data" && event.data) {
            content += event.data.content;
            yield event as LlamaSSEEvent;

            if (event.data.stop) {
              cont = false;
              break;
            }
          }

          if (key === "error" && event.error) {
            try {
              if (event.error.message.includes("slot unavailable")) {
                throw new Error("slot unavailable");
              } else {
                console.error(
                  `llama.cpp error [${event.error.code} - ${event.error.type}]: ${event.error.message}`,
                );
              }
            } catch (_e) {
              console.error(`Error parsing error data:`, event.error);
            }
          }
        }
      }
    }
  } catch (e: unknown) {
    if (
      typeof e === "object" &&
      e !== null &&
      "name" in e &&
      (e as { name: string }).name !== "AbortError"
    ) {
      console.error("llama error: ", e);
    } else if (e instanceof Error) {
      console.error("llama error: ", e.message);
    } else {
      console.error("Unexpected error type:", e);
    }
    throw e;
  } finally {
    controller.abort();
  }

  return content;
}
