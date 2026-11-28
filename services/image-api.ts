import type {
  ImageOutputFormat,
  PdfOptions,
} from "@/types/image-tools";
import { makeOutputFilename } from "@/utils/files";

function getApiBaseUrl() {
  const apiBaseUrl = process.env.NEXT_PUBLIC_API_URL?.trim();
  if (!apiBaseUrl) {
    throw new Error(
      "Falta NEXT_PUBLIC_API_URL. Configúrala en .env.local o en las variables de entorno del despliegue.",
    );
  }
  return apiBaseUrl.replace(/\/+$/, "");
}

async function responseError(response: Response) {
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
  return `El servidor respondió con el estado ${response.status}.`;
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

async function postMultipart(path: string, form: FormData) {
  const response = await fetch(`${getApiBaseUrl()}${path}`, {
    method: "POST",
    body: form,
  });
  if (!response.ok) throw new Error(await responseError(response));

  const blob = await response.blob();
  if (blob.size === 0) throw new Error("El servidor devolvió un archivo vacío.");
  return {
    blob,
    filename: filenameFromDisposition(response.headers.get("content-disposition")),
  };
}

export async function convertImage(
  file: File,
  format: ImageOutputFormat,
  quality?: number,
) {
  const form = new FormData();
  form.append("file", file);
  form.append("format", format);
  if (quality !== undefined) form.append("quality", String(quality));
  const response = await postMultipart("/images/convert", form);
  return {
    ...response,
    filename: response.filename ?? makeOutputFilename(file.name, format),
  };
}

export async function createPdf(files: File[], options: PdfOptions = {}) {
  const form = new FormData();
  files.forEach((file) => form.append("files", file));
  form.append("options", JSON.stringify(options));
  const response = await postMultipart("/pdfs/from-images", form);
  return {
    ...response,
    filename: response.filename ?? "imagenes-convertidas.pdf",
  };
}
