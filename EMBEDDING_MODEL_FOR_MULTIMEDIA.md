## Non-Text (Multimodal) Embedding Comparison

When indexing **images, scanned PDFs/diagrams, audio, or video** alongside text, models must map different modalities into a **shared vector space** so a text query (e.g., `"green velvet armchair"`) can retrieve matching media.

---

### 1. Multimodal Model Comparison

| Metric | Gemini (`gemini-embedding-2`) | `embeddinggemma-2` (Ollama / Local) | `SigLIP 2` (`Base` / `SO400M`, ONNX) | `nomic-embed-vision-v1.5` (Sidecar) | `Qwen3-VL-Embedding-2B` (Sidecar) | `jina-clip-v2` (Sidecar) |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Runtime** | Managed Cloud API | Ollama (`>= v0.40.4`) or Python | Pure ONNX Runtime (Java / Python) | Python (`FastEmbed` / Transformers) | Python (`vLLM` / `SentenceTransformers`) | Python / ONNX |
| **Modalities** | Text, **Image, Audio, Video, PDF** | Text, Code, **Image, Video frames, Audio** | Text + **Image** | **Image** *(aligned with `nomic-embed-text-v1.5`)* | Text, **Image, Screenshots, Video** | Text + **Image** |
| **License & Privacy** | Proprietary; cloud API (paid tier private; free tier trains Google models) | **Apache 2.0**; 100% local | **Apache 2.0**; 100% local | **Apache 2.0**; 100% local | **Apache 2.0**; 100% local | **CC BY-NC 4.0** *(non-commercial only without license)* |
| **Parameters** | Undisclosed (API) | Modular: `270M` text / `440M` +vision / `740M` +audio | ~86M–400M+ (vision+text) | **92M** (vision tower) | **2B** *(also 8B)* | 865M |
| **Disk / RAM Footprint** | 0 MB (cloud) | ~304 MB–1.3 GB disk; ~567 MB–1.5 GB RAM | **~181 MB ONNX**; ~468 MB peak RAM (`Base`) | **~92 MB** (+ `nomic-embed-text` ~274 MB) | ~4–6 GB RAM / VRAM (GPU recommended) | ~1.7–3.5 GB RAM / VRAM |
| **Dimensions (MRL)** | `128–3,072` (rec: `768`, `1536`, `3072`) | **`768`** (MRL: `512`, `256`, `128`) | `768` (`Base`) / `1,152` (`SO400M`) | **`768`** (MRL: `512`, `256`, `128`, `64`) | Up to `2,048` (MRL flexible) | `1,024` (MRL down to `64`) |
| **Max Context / Input** | 8,192 tokens (native PDF OCR + interleaved A/V) | 8K tokens (~29 images, ~58 frames, or ~5.5 min audio) | 224×224–512×512 px; short text (64 tokens) | 1 PNG/JPEG/WebP per call | 32K tokens (multi-image & video) | 8K text tokens; 512×512 images |
| **Languages** | 100+ languages | 100+ languages | 109 languages | English-focused | 30+ languages | 108 languages |
| **Retrieval Quality** | **SOTA** across text, image, DocVQA, video & speech | **Best sub-1B** unified multimodal; moderate multilingual text vs cloud | **Strong** image-text & zero-shot localization; weak text-only RAG | Good English image-text; preserves `nomic-embed-text` quality | **Best-in-class open-weight** visual docs, screenshots & video | Strong multilingual image-text (`512×512`) |
| **API / Compute Cost** | Text: `$0.20`/1M<br>Image: `$0.45`/1M (`~$0.00012`/img)<br>Audio: `$6.50`/1M (`~$0.00016`/s)<br>Video: `$12.00`/1M (`~$0.00079`/frame) | **$0** (runs on CPU or modest GPU) | **$0** (fast even on CPU via ONNX) | **$0** (CPU or GPU) | **$0** (GPU strongly recommended) | **$0** *(commercial use requires Jina license)* |

---

### 2. Modality-by-Modality Architecture Guide

| What You Are Indexing | Best Local Option | Best Cloud Option | Recommended Pattern |
| :--- | :--- | :--- | :--- |
| **Product photos / Assets / Screenshots** | `embeddinggemma-2:440m` (Ollama) or `SigLIP 2` (ONNX) | `gemini-embedding-2` | Single-vector cross-modal (`image` + `text` in same `pgvector` table) |
| **Already using `nomic-embed-text-v1.5`** | **`nomic-embed-vision-v1.5`** (Python/FastEmbed sidecar) | — | Zero text re-embedding required; vision vectors align directly with existing 768-d text vectors |
| **Scanned PDFs / Slides / Charts** | `Qwen3-VL-Embedding-2B` or `embeddinggemma-2:440m` (page images) | `gemini-embedding-2` (native PDF) | Render PDF pages to PNGs and embed page images, **or** run Vision-LLM OCR $\rightarrow$ text embed |
| **Spoken Audio (Meetings / Calls)** | **Whisper (ASR) $\rightarrow$ text embedding** (`bge-m3` / `nomic-embed-text`) | `gemini-embedding-2` | Transcription + text RAG is usually cheaper, more accurate for exact words, and supports long recordings |
| **Non-speech Audio (SFX / Music)** | `embeddinggemma-2:740m` | `gemini-embedding-2` | Direct audio embedding (transcription loses non-verbal audio meaning) |
| **Video Clips** | `Qwen3-VL-Embedding-2B` or `embeddinggemma-2` (sampled frames + audio transcript) | `gemini-embedding-2` | Sample keyframes + chunk metadata (`start_sec`, `end_sec`) in `vector_store.metadata` |

---

### 3. Spring AI + `pgvector` Implementation Notes for Non-Text

1. **Spring AI `TransformersEmbeddingModel` is text-only:**
   * The Spring AI ONNX starter (`spring-ai-starter-model-transformers`) only tokenizes text and cannot natively accept `byte[]` images or audio.
2. **Use Spring AI 2.1+ `VectorStore.upsert()` for Non-Text Vectors:**
   * Spring AI 2.1 introduced `VectorStore.upsert(...)` and a `similaritySearch` overload taking a pre-computed `float[]` vector.
   * Flow: Your service sends images/audio to **Ollama `/api/embed`** (using base64 `image` / `audio` fields), **Vertex AI / Gemini**, or a **local ONNX/Python microservice**, then saves the returned vector + media URI/timestamps via `pgVectorStore.upsert(...)`.
3. **Avoid `ColPali` / `ColQwen2` in Standard `PgVectorStore`:**
   * Late-interaction visual document models (`ColPali`) emit ~1,000 vectors *per PDF page* (multi-vector `MaxSim`), which is incompatible with Spring AI's `1 row = 1 vector` `vector_store` table without custom SQL/vector-DB schemas.
4. **Watch Video & Audio Costs on Cloud APIs:**
   * While cloud text embeddings are pennies (`$0.20/1M`), video (`$12.00/1M` tokens) and audio (`$6.50/1M` tokens) scale up 30–60× faster on large media archives—making local `embeddinggemma-2` or Whisper + local text embeddings significantly cheaper for bulk media backfills.
