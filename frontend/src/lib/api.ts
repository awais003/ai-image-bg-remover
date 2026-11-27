import JSZip from "jszip";

import { outputNameFor } from "./files";

export const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL?.trim() || "http://localhost:8000"
).replace(/\/+$/, "");

export type SingleBackgroundResult = {
  blob: Blob;
  filename: string;
};

export type BatchBackgroundResult = {
  files: Array<{ name: string; blob: Blob }>;
  zip: Blob;
};

async function readError(response: Response): Promise<string> {
  try {
    const payload = (await response.json()) as { detail?: unknown };
    if (typeof payload.detail === "string") return payload.detail;

    if (Array.isArray(payload.detail)) {
      const messages = payload.detail
        .map((item) =>
          typeof item === "object" &&
          item !== null &&
          "msg" in item &&
          typeof item.msg === "string"
            ? item.msg
            : null,
        )
        .filter((message): message is string => Boolean(message));

      if (messages.length) return messages.join(" ");
    }
  } catch {
    // Fall through to the generic status message.
  }

  return `The server returned an error (${response.status}). Please try again.`;
}

function networkError(): Error {
  return new Error(
    `Could not reach the local backend at ${API_BASE_URL}. Make sure FastAPI is running and NEXT_PUBLIC_API_URL is correct.`,
  );
}

function parseFilename(disposition: string | null): string | null {
  if (!disposition) return null;

  const match = disposition.match(/filename\*?=(?:UTF-8''|")?([^";]+)"?/i);
  if (!match) return null;

  try {
    return decodeURIComponent(match[1]);
  } catch {
    return match[1];
  }
}

export async function removeSingleBackground(
  file: File,
): Promise<SingleBackgroundResult> {
  const formData = new FormData();
  formData.append("file", file, file.name);

  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}/api/remove-background`, {
      method: "POST",
      body: formData,
    });
  } catch {
    throw networkError();
  }

  if (!response.ok) throw new Error(await readError(response));

  const blob = await response.blob();
  if (!blob.size) throw new Error("The server returned an empty image.");

  return {
    blob,
    filename:
      parseFilename(response.headers.get("content-disposition")) ??
      outputNameFor(file.name),
  };
}

export async function removeBatchBackground(
  files: File[],
): Promise<BatchBackgroundResult> {
  const formData = new FormData();
  files.forEach((file) => formData.append("files", file, file.name));

  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}/api/remove-background/batch`, {
      method: "POST",
      body: formData,
    });
  } catch {
    throw networkError();
  }

  if (!response.ok) throw new Error(await readError(response));

  const zip = await response.blob();
  if (!zip.size) throw new Error("The server returned an empty ZIP archive.");

  let archive: JSZip;
  try {
    archive = await JSZip.loadAsync(zip);
  } catch {
    throw new Error("The server returned an unreadable ZIP archive.");
  }

  const entries = Object.values(archive.files).filter((entry) => !entry.dir);
  if (entries.length !== files.length) {
    throw new Error("The server returned an unexpected number of images.");
  }

  const results = [];
  for (const entry of entries) {
    const blob = await entry.async("blob");
    if (!blob.size) {
      throw new Error(`The server returned an empty image for ${entry.name}.`);
    }
    results.push({ name: entry.name, blob });
  }

  return { files: results, zip };
}

export function toUserMessage(error: unknown): string {
  if (error instanceof Error && error.message) return error.message;
  return "Something went wrong while processing your images. Please try again.";
}
