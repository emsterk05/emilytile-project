"""Streaming wrapper around google-genai that records token usage to Prometheus.

We stream the model response to the caller as text chunks, and once the stream
is exhausted we read the accumulated stream metadata to emit token-usage
counters so finance can attribute spend per feature.
"""
from __future__ import annotations

from typing import Iterator

from google import genai
from prometheus_client import Counter

_PROMPT_TOKENS = Counter(
    "genai_prompt_tokens_total", "Prompt tokens consumed", ["feature"]
)
_OUTPUT_TOKENS = Counter(
    "genai_output_tokens_total", "Output tokens produced", ["feature"]
)


class UsageMeteredClient:
    def __init__(self, api_key: str, model: str = "gemini-2.5-flash") -> None:
        self._client = genai.Client(api_key=api_key)
        self._model = model

    def stream_text(self, feature: str, prompt: str) -> Iterator[str]:
        stream = self._client.models.generate_content_stream(
            model=self._model,
            contents=prompt,
        )

        for chunk in stream:
            if chunk.text:
                yield chunk.text

        self._record_usage(feature, stream.stream_metadata)

    def _record_usage(self, feature: str, stream_metadata) -> None:
        usage = stream_metadata.usage
        if usage is None:
            return
        _PROMPT_TOKENS.labels(feature=feature).inc(usage.prompt_token_count or 0)
        _OUTPUT_TOKENS.labels(feature=feature).inc(usage.candidates_token_count or 0)
