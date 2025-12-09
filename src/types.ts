export interface LlamaParams {
  api_key?: string;
  n_predict: number;
  stream: boolean;
  temperature?: number;
  top_p?: number;
  stop?: string[];
}

export interface LlamaConfig {
  controller?: AbortController;
  api_url?: string;
}

export interface LlamaCompletionParams extends LlamaParams {
  prompt: string;
}

export interface LlamaEventError {
  message: string;
  code: number;
  type: string;
}

export interface LlamaEventData {
  content: string;
  id_slot: number;
  stop: boolean;
  model: string;
  tokens_predicted: number;
  tokens_evaluated: number;
  prompt: string;
  truncated: boolean;
  stopped_eos: boolean;
  stopped_word: boolean;
  stopped_limit: boolean;
  stopping_word: string;
  tokens_cached: number;
  timings: {
    prompt_n: number;
    prompt_ms: number;
    prompt_per_token_ms: number;
    prompt_per_second: number;
    predicted_n: number;
    predicted_ms: number;
    predicted_per_token_ms: number;
    predicted_per_second: number;
  };
}

export interface LlamaSSEEvent {
  event?: unknown;
  data?: LlamaEventData;
  id?: string;
  retry?: number;
  error?: LlamaEventError;
  [key: string]: unknown;
}

export type ParsedValue = string | LlamaEventData | LlamaEventError | undefined;
