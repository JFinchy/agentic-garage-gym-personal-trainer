import { ChatGoogleGenerativeAI, GoogleGenerativeAIEmbeddings } from "@langchain/google-genai";
import { ChatOllama, OllamaEmbeddings } from "@langchain/ollama";

export type LlmProvider = "gemini" | "ollama";

function resolveProvider(): LlmProvider {
  const raw = (process.env.LLM_PROVIDER || "gemini").toLowerCase();
  if (raw !== "gemini" && raw !== "ollama") {
    throw new Error(`Unsupported LLM_PROVIDER "${raw}". Use "gemini" or "ollama".`);
  }
  return raw;
}

export function createChatModel() {
  const provider = resolveProvider();

  if (provider === "ollama") {
    return new ChatOllama({
      model: process.env.OLLAMA_MODEL || "llama3.1",
      baseUrl: process.env.OLLAMA_BASE_URL || "http://localhost:11434",
      temperature: 0,
    });
  }

  return new ChatGoogleGenerativeAI({
    model: process.env.GEMINI_MODEL || "gemini-flash-latest",
    temperature: 0,
  });
}

export function createEmbeddings() {
  const provider = resolveProvider();

  if (provider === "ollama") {
    return new OllamaEmbeddings({
      model: process.env.OLLAMA_EMBEDDING_MODEL || "nomic-embed-text",
      baseUrl: process.env.OLLAMA_BASE_URL || "http://localhost:11434",
    });
  }

  return new GoogleGenerativeAIEmbeddings({
    model: process.env.GEMINI_EMBEDDING_MODEL || "gemini-embedding-001",
  });
}
