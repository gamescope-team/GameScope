# GameScope RAG Architecture

## 1. Overview

GameScope includes a Retrieval-Augmented Generation (RAG) chatbot that answers questions using the project's PDF knowledge base.

Instead of relying entirely on the language model's existing knowledge, the system retrieves relevant document passages and supplies them as context for answer generation.

The RAG pipeline uses LangChain, Hugging Face embeddings, FAISS, and Groq.

## 2. Knowledge Base

The knowledge base is created from PDF documents stored inside the project's `documents/` directory.

The documents cover:

- Video game sales dataset documentation.
- Gaming platforms.
- Video game genres.
- Gaming industry trends.
- Game publishing and marketing.

The document loader searches the documents directory recursively and loads PDF pages using LangChain's `PyPDFLoader`.

Each loaded page retains source filename and page metadata.

A small number of known PDF text-extraction spelling errors are corrected during loading.

An additional verified text description of the video game genre chart is added to improve retrieval of its visual information.

## 3. Document Processing

After loading, documents are divided into smaller text chunks using LangChain's `RecursiveCharacterTextSplitter`.

**Chunking configuration:**

| Parameter | Value |
|---|---:|
| Chunk size | 700 characters |
| Chunk overlap | 100 characters |

The overlap helps preserve context between consecutive chunks.

The system also removes reference-only chunks that are empty or dominated by URLs.

## 4. Embedding Model

GameScope uses the Hugging Face embedding model:

`BAAI/bge-small-en-v1.5`

The model converts document chunks and user questions into numerical vector representations.

Configuration:

- Device: CPU
- Normalized embeddings: Enabled

These embeddings allow the system to retrieve passages based on semantic similarity rather than relying only on exact keyword matches.

## 5. Vector Database

The project uses **FAISS (Facebook AI Similarity Search)** as its vector database.

The processed document chunks and their embeddings are stored locally in:

`backend/rag/vectorstore_hf/`

The directory contains:

- `index.faiss`: Stores the vector index.
- `index.pkl`: Stores associated document information and metadata.

The vector database is created through `build_vectorstore_hf.py` and loaded when the RAG pipeline needs it.

## 6. Retrieval Process

When a user submits a question:

1. The question is passed to the retrieval pipeline.
2. FAISS searches for semantically similar document chunks.
3. The system retrieves up to 15 candidate documents.
4. A relevance threshold of 0.65 is applied to the returned distance scores.
5. Documents passing the threshold are selected as relevant context.

The retrieval configuration is:

| Parameter | Value |
|---|---:|
| Top-K | 15 |
| Relevance threshold | 0.65 |

The retrieved passages retain their source filenames and page numbers.

## 7. Answer Generation

For supported questions, retrieved document passages are combined into a context and sent to the Groq API.

The generation model is:

`openai/gpt-oss-120b`

The system prompt instructs the model to:

- Use only the supplied document context.
- Avoid inventing facts, figures, rankings, and predictions.
- Clearly identify information that is unavailable.
- Mention source filenames and page numbers.
- Avoid treating unrelated statistics as evidence.

The generation configuration uses temperature 0 and a maximum of 1,200 completion tokens.

The Groq API key is loaded from the project's environment configuration using `GROQ_API_KEY`.

## 8. Additional Answering Logic

The pipeline also contains deterministic answering logic for selected question categories.

### Gaming platform questions

When the relevant platform guide is retrieved and the question matches the platform-related conditions, a predefined answer is returned.

### Video game genre questions

When the genre guide is retrieved and the question matches the genre-related conditions, a predefined answer is returned.

This logic helps preserve the verified interpretation of the genre chart and platform information.

### Unsupported future predictions

The pipeline checks for certain unsupported future sales predictions before retrieval.

When a question matches these refusal conditions, the system returns a predefined message explaining that the available knowledge base does not support a reliable answer or prediction.

## 9. Source Attribution

The chatbot returns source information alongside its answer.

Each source entry includes:

- Source filename.
- PDF page number.
- A text snippet.
- Retrieval distance score.

This allows users to identify the document passages used by the chatbot.

## 10. Chat API Response

The RAG pipeline is accessed through:

`POST /chat`

The request contains a question:

```json
{
  "question": "What are the major gaming platforms?"
}
```

The response contains:

- `question`: The submitted question.
- `answer`: The generated or predefined answer.
- `sources`: Retrieved source information.

If no relevant documents are found, the system returns its predefined insufficient-information response with an empty sources list.

## 11. Error Handling

The RAG pipeline handles failures during model loading, retrieval, and answer generation.

If processing fails, it returns a fallback message indicating that the embedding model, FAISS database, or Groq configuration may need attention.

The pipeline also logs processing information, including loading, retrieval, and generation times.

## 12. Limitations

The chatbot depends on the contents and quality of its PDF knowledge base.

Its answers are limited by the information available in the retrieved passages. It does not automatically calculate every dataset statistic or guarantee that retrieved passages contain all the information needed to answer a question.

Retrieval can also return irrelevant or repetitive passages, and the relevance threshold does not guarantee factual correctness.

The chatbot should therefore be treated as a document-grounded research assistant rather than a replacement for direct dataset analysis.

