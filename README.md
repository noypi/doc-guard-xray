## Demo
[https://doc-guard-xray.vercel.app/](https://doc-guard-xray.vercel.app/)

multi-tenant, RLS, pgvector, spring ai, pii-safe, mcp, hybrid ssr+spa takeover for SEO

## Decisions
### backend

#### DB
Indexed 768-dimensional embeddings in PostgreSQL `pgvector` using HNSW to support low-latency similarity search
alongside frequent document re-indexing and cascading deletes

- all tenant-owned tables (`documents`, `vector_store`, `usage_logs`) enforce RLS
- connection-pool-safe RLS via AOP (`TenantRlsAspect`) and `@Transactional`
- use 768 dimensions (via Matryoshka Representation Learning, staying under HNSW's 2,000-dim cap). ~3KB per chunk estimates.

#### HNSW over IVFFlat
- spring's HNSW defaults to use cosine index. IVFFlat requires pre-existing data to compute clusters
- HNSW supports incremental inserts from empty. IVFFlat degrades on an empty growing table
- HNSW handles incremental updates smoothly, but heavy document updates/deletes can cause gradual recall drift.

#### MCP
- reuse `ApiKeyAuthFilter`, `TenantContext`, `TenantRlsAspect`. 
- reuse queryDocs from DocumentService

## Needs improvement
- `documents` table houses the `content` for now,
should use a blobstore and extract the content from supported files (pdf, docx,..etc)
- Single-vector limits: Single-vector dense search can struggle on high-overlap or exact-keyword queries even at moderate corpus sizes (around 50k in benchmarks), while HNSW index cost scales primarily with vector dimensions, dataset size, and memory (m / ef_search). Use hybrid search (vector + lexical + RRF) when exact terms or multi-constraint recall matter.
- Primary keys: Random UUIDs (v4) cause B-tree page splits and index bloat; prefer BIGINT (sequences/identity or distributed IDs like Snowflake) or time-ordered UUIDv7.

## Embedding Model Comparison & Architecture Decision

This document compares our current cloud embedding setup (**Gemini**) against self-hosted local alternatives (**ONNX** in-process and **Ollama** sidecar) for Spring AI + PostgreSQL (`pgvector`).

> **Compatibility Rule:** Vectors from different models live in incompatible vector spaces. Switching models requires altering `vector_store.embedding` dimensions, rebuilding the HNSW index, and re-embedding all existing `content` rows.

---

### 1. Core Model Comparison

| Metric | Gemini (`gemini-embedding-001` / `-2`) | `BAAI/bge-small-en-v1.5` (ONNX) | `nomic-embed-text` (`v1.5`, Ollama) | `BAAI/bge-m3` (Ollama) |
| :--- | :--- | :--- | :--- | :--- |
| **Deployment** | Managed Cloud API | In-process JVM (ONNX Runtime) | Local / Sidecar container (Ollama) | Local / Sidecar container (Ollama) |
| **License & Privacy** | Proprietary; data sent to Google (free tier trains Google models; paid tier private) | MIT; 100% local / air-gapped | Apache 2.0; 100% local / air-gapped | MIT; 100% local / air-gapped |
| **Parameters** | Undisclosed (API) | ~33.3M | 137M | 568M |
| **Model Disk Footprint** | 0 MB (cloud) | ~133 MB (FP32 ONNX) / ~40–65 MB (quantized) | ~274 MB (Ollama quantized) | ~1.2 GB (Ollama quantized) |
| **Runtime RAM / VRAM** | 0 MB (cloud) | ~300–500 MB JVM RAM overhead | ~400–700 MB RAM or VRAM | ~1.5–2.5 GB RAM or VRAM |
| **Output Dimensions** | **3,072** default (MRL: `768`, `1536`, `3072`) *(legacy `004`: 768)* | **384** (fixed, non-MRL) | **768** native (MRL: `512`, `256`, `128`, `64`) | **1,024** (fixed) |
| **Max Context Window** | `2,048` tokens (`-001`) / `8,192` tokens (`-2`) | **512** tokens | **8,192** tokens | **8,192** tokens |
| **Languages** | 100+ languages | **English only** | **English-focused** | **100+ languages** (multilingual) |
| **Quality (MTEB)** | **Top-tier** (`67.71` Multi v2 / `64.35` Eng v2 on `-001`) | **Solid English** (`~62.2` MTEB Eng avg) | **Strong English** (`62.28` MTEB Eng @ 768d; `61.04` @ 256d) | **Strong Multilingual** (`59.56` MTEB Multi; strong long-doc retrieval) |
| **Query Latency** | ~80–250+ ms (internet RTT + API) | **~10–40 ms** (CPU, zero network hop) | ~15–60 ms (GPU) / ~50–150 ms (CPU + localhost HTTP) | ~30–80 ms (GPU) / ~150–400 ms (CPU + localhost HTTP) |
| **API Cost (per 1M tokens)** | `-001`: **$0.15** (`$0.075` batch)<br>`-2`: **$0.20** text (`$0.10` batch)<br>*(Free tier rate-limited)* | **$0** (uses app server CPU/RAM) | **$0** (uses host/sidecar CPU/GPU/RAM) | **$0** (uses host/sidecar CPU/GPU/RAM) |
| **Ops Complexity** | Low (API key + billing) | **Lowest self-hosted** (single JAR; zero extra containers) | Medium (manage Ollama service + model pull) | Medium-High (Ollama service + higher RAM/GPU needs) |

> **2026 Ollama Alternative Worth Noting:** `qwen3-embedding:0.6b` (~639 MB, 32K context, 100+ languages, MRL up to 1,024 dims, `64.33` MTEB Multilingual, Apache 2.0) outperforms `bge-m3` on multilingual benchmarks with roughly half the disk footprint.

---

### 2. PostgreSQL (`pgvector`) Storage & Indexing Impact

Raw vector storage scales linearly (`dimensions × 4 bytes` for `float32`). HNSW indexes roughly double total disk/RAM usage and **must fit in PostgreSQL `shared_buffers` / OS page cache** for fast queries.

| Dimensions | Example Model | Raw Vector Size (100k rows) | Est. Table + HNSW Index (100k rows) | `pgvector` HNSW Compatibility |
| :---: | :--- | :---: | :---: | :--- |
| **384** | `bge-small-en-v1.5` | ~153 MB | ~300–400 MB | Native `vector(384)` (fastest index build & scan) |
| **768** | `nomic-embed-text` / Gemini (MRL) | ~307 MB | ~600–800 MB | Native `vector(768)` |
| **1,024** | `bge-m3` | ~410 MB | ~800 MB–1.0 GB | Native `vector(1024)` |
| **3,072** | `gemini-embedding-001` (default) | ~1.23 GB | ~2.5–3.0 GB | **Exceeds 2,000-dim `vector` HNSW limit** — requires `halfvec(3072)` or MRL truncation (`768`/`1536`) |

---

### 3. Cost vs. Infrastructure Trade-off (Example Workload)

Assuming **10M tokens** initial corpus backfill + **2M query tokens/month**:

| Approach | Year-1 API Cost | Infra Impact | Key Risk / Bottleneck |
| :--- | :--- | :--- | :--- |
| **Gemini (`-001`)** | ~$5.10 (standard) / ~$4.35 (with batch backfill) | Zero extra RAM/CPU | External API latency, rate limits (`429`), vendor lock-in, data egress |
| **ONNX (`bge-small-en-v1.5`)** | **$0** | +300–500 MB JVM RAM; CPU spikes during bulk ingest | 512-token truncation on long chunks; English-only |
| **Ollama (`nomic-embed-text`)** | **$0** | +512 MB–1 GB sidecar RAM | Extra container to monitor/health-check; CPU ingest slow without GPU |
| **Ollama (`bge-m3`)** | **$0** | +2–3 GB sidecar RAM (GPU strongly preferred for bulk backfill) | High CPU latency during batch re-embedding if no GPU is available |

---

### 4. Spring AI Implementation Gotchas

* **Gemini (`gemini-embedding-001` / `-2`):**
  * `text-embedding-004` is deprecated; migrating to `-001` or `-2` still requires re-embedding.
  * If keeping Gemini for chat only, set `spring.ai.model.embedding.text=none` to prevent `EmbeddingModel` bean conflicts.
* **`BAAI/bge-small-en-v1.5` (ONNX):**
  * Spring AI `TransformersEmbeddingModel` defaults to mean pooling (BGE v1.5 recommends CLS pooling + optional query prefix), which causes minor score differences—always re-tune `similarityThreshold` in `SearchRequest`.
  * Persist `spring.ai.embedding.transformer.cache.directory` or bundle `.onnx` / `tokenizer.json` locally for air-gapped containers.
* **`nomic-embed-text` (`v1.5`, Ollama):**
  * Trained with mandatory task prefixes: prepend `search_document: ` when indexing and `search_query: ` when querying for optimal retrieval recall.
  * Supports Matryoshka truncation (`512` / `256` dims) if you need smaller `pgvector` indexes later.
* **`BAAI/bge-m3` (Ollama):**
  * Ollama's `/api/embed` returns dense vectors only (does not expose `bge-m3`'s sparse/ColBERT outputs).

---

### 5. Decision Matrix

* **Pick `BAAI/bge-small-en-v1.5` (ONNX)** if:
  * Documents are **English**, chunks are **<= 512 tokens (~350–400 words)**, you want **zero extra containers**, and you want **lowest query latency (10–40 ms)** and **lowest `pgvector` RAM/disk usage**.
* **Pick `nomic-embed-text` (Ollama)** if:
  * Documents are **English**, you have **long chunks (> 512 up to 8,192 tokens)**, and running an Ollama sidecar container is acceptable.
* **Pick `BAAI/bge-m3` (or `qwen3-embedding:0.6b`) (Ollama)** if:
  * You need **multilingual / cross-lingual retrieval** and **long context (8,192+ tokens)** on private infrastructure.
* **Stay on Gemini (`gemini-embedding-001` / `-2`)** if:
  * Data privacy allows third-party APIs, you want **zero local CPU/RAM overhead**, or you need **multimodal (PDF/image/audio/video)** embeddings (`-2`).
