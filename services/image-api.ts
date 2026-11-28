import type {
  ImageOutputFormat,
  PdfOptions,
} from "@/types/image-tools";
import { getMessage, Language } from "@/i18n/messages";
import { makeOutputFilename } from "@/utils/files";

const REQUEST_TIMEOUT_MS = 120_000;

export class ApiRequestError extends Error {
  constructor(
    message: string,
    readonly reason: "network" | "timeout",
  ) {
    super(message);
    this.name = "ApiRequestError";
  }
}

function getApiBaseUrl(language: Language) {
  const apiBaseUrl = process.env.NEXT_PUBLIC_API_URL?.trim();
  if (!apiBaseUrl) {
    throw new Error(getMessage(language, "fallbackApiConfig"));
  }
  return apiBaseUrl.replace(/\/+$/, "");
}

async function responseError(response: Response, language: Language) {
  try {
    const payload: unknown = await response.json();
    if (
      typeof payload === "object" &&
      payload !== null &&
      "error" in payload &&
      typeof payload.error === "object" &&
      payload.error !== null &&
      "message" in payload.error &&
      typeof payload.error.message === "string"
    ) {
      return payload.error.message;
    }
  } catch {
    // Keep an HTTP-based error when the response body isn't JSON.
  }
  return getMessage(language, "httpError", { status: response.status });
}

function filenameFromDisposition(header: string | null) {
  if (!header) return null;
  const encoded = header.match(/filename\*\s*=\s*UTF-8''([^;]+)/i)?.[1];
  if (encoded) {
    try {
      return decodeURIComponent(encoded.replace(/^"|"$/g, ""));
    } catch {
      return encoded.replace(/^"|"$/g, "");
    }
  }
  return header.match(/filename\s*=\s*"([^"]+)"|filename\s*=\s*([^;]+)/i)?.[1]?.trim()
    ?? header.match(/filename\s*=\s*([^;]+)/i)?.[1]?.trim()
    ?? null;
}

async function postMultipart(path: string, form: FormData, language: Language) {
  const controller = new AbortController();
  let timedOut = false;
  const timeoutId = setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, REQUEST_TIMEOUT_MS);

  try {
    const response = await fetch(`${getApiBaseUrl(language)}${path}`, {
      method: "POST",
      body: form,
      signal: controller.signal,
    });
    if (!response.ok) throw new Error(await responseError(response, language));

    const blob = await response.blob();
    if (blob.size === 0) throw new Error(getMessage(language, "emptyResponse"));
    return {
      blob,
      filename: filenameFromDisposition(response.headers.get("content-disposition")),
    };
  } catch (error) {
    if (timedOut) {
      throw new ApiRequestError(getMessage(language, "requestTimeout"), "timeout");
    }
    if (error instanceof TypeError || (error instanceof DOMException && error.name === "AbortError")) {
      throw new ApiRequestError(getMessage(language, "serviceUnavailable"), "network");
    }
    throw error;
  } finally {
    clearTimeout(timeoutId);
  }
}

export async function convertImage(
  file: File,
  format: ImageOutputFormat,
  quality?: number,
  language: Language = "es",
) {
  const form = new FormData();
  form.append("file", file);
  form.append("format", format);
  if (quality !== undefined) form.append("quality", String(quality));
  const response = await postMultipart("/images/convert", form, language);
  return {
    ...response,
    filename: response.filename ?? makeOutputFilename(file.name, format),
  };
}

export async function createPdf(
  files: File[],
  options: PdfOptions = {},
  language: Language = "es",
) {
  const form = new FormData();
  files.forEach((file) => form.append("files", file));
  form.append("options", JSON.stringify(options));
  const response = await postMultipart("/pdfs/from-images", form, language);
  return {
    ...response,
    filename: response.filename ?? "imagenes-convertidas.pdf",
  };
}
