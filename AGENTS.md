# MCP Streamable (JS) – Agent Guide

## Architecture

This is a Streamable HTTP MCP server built with Hono and Bun. MCP communication uses POST requests with JSON responses; GET /mcp provides an SSE keep-alive for LM Studio compatibility.

## TOON Middleware

**Location:** `src/middleware/`

The TOON (Token-Oriented Object Notation) feature is implemented as a response interceptor in `src/middleware/toon.ts`, not as traditional request middleware.

### Architectural Decisions

1. **Response interception, not request middleware**  
   TOON conversion happens after the MCP transport returns. We intercept the `Response` object, parse the JSON body, encode to TOON, and return a new `Response` with `Content-Type: application/toon`. This keeps the transport layer unchanged and avoids wrapping the entire request pipeline.

2. **Client opt-in via Accept header**  
   TOON is only used when the client sends `Accept: application/json, text/event-stream, application/toon`. The MCP transport still requires `application/json` and `text/event-stream`; `application/toon` signals a preference for TOON when the server supports it.

3. **Feature flag**  
   `ENABLE_TOON` or `MCP_ENABLE_TOON` must be set to `1` or `true`. Both server flag and client `Accept` header must be present for TOON responses.

4. **Stateless, per-request**  
   The interceptor is stateless. Each POST /mcp request is handled independently; no session or shared state is used for TOON conversion.

### Usage

- **Default:** JSON responses (no changes for existing clients).
- **TOON:** Set `ENABLE_TOON=1` and send `Accept: application/json, text/event-stream, application/toon`.
