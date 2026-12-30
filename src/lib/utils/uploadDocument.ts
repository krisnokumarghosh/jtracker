// File upload. Server action diye upload-er progress (koto % holo) paoa jay na,
// tai ekhane XMLHttpRequest diye sorasori API-te pathai.
import type {
  DocumentItem,
  UploadDocumentResponse,
} from "../dataInterfase/document";

export function uploadWithProgress(
  file: File,
  onProgress: (percent: number) => void,
): Promise<DocumentItem> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("POST", "/api/docs");

    xhr.upload.addEventListener("progress", (event) => {
      if (!event.lengthComputable) return;
      onProgress(Math.round((event.loaded / event.total) * 100));
    });

    xhr.addEventListener("load", () => {
      let data: UploadDocumentResponse | null = null;
      try {
        data = JSON.parse(xhr.responseText) as UploadDocumentResponse;
      } catch {
        // API 500 hole JSON na-o thakte pare
      }

      if (xhr.status >= 200 && xhr.status < 300 && data?.document) {
        resolve(data.document);
        return;
      }

      if (xhr.status === 401) {
        reject(new Error("Session expired. Please log in again."));
        return;
      }

      reject(new Error(data?.error ?? "Upload failed"));
    });

    xhr.addEventListener("error", () =>
      reject(new Error("Network error. Please try again.")),
    );
    xhr.addEventListener("abort", () => reject(new Error("Upload cancelled")));

    const form = new FormData();
    form.append("file", file);
    xhr.send(form);
  });
}
