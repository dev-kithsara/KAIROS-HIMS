// src/features/offline-sync/offlineFiles.ts
import { Directory, File, Paths } from "expo-file-system";
import { EvidenceFile } from "@/features/evidence";

const OFFLINE_EVIDENCE_DIR_NAME = "kairos_offline_evidence";

function getOfflineDir(): Directory {
  const dir = new Directory(Paths.document, OFFLINE_EVIDENCE_DIR_NAME);
  if (!dir.exists) {
    dir.create({ intermediates: true });
  }
  return dir;
}

/**
 * Copies picked/captured evidence files from temporary cache into persistent
 * app document storage so they survive app restarts while waiting for Wi-Fi.
 */
export function persistEvidenceFilesLocally(
  submissionId: string,
  files: EvidenceFile[],
): EvidenceFile[] {
  if (files.length === 0) return [];
  const dir = getOfflineDir();

  return files.map((item, idx) => {
    try {
      // Already stored inside our persistent offline directory
      if (item.uri.includes(OFFLINE_EVIDENCE_DIR_NAME)) {
        return item;
      }
      const safeName = item.name.replace(/[^a-zA-Z0-9._-]/g, "_");
      const destFile = new File(dir, `${submissionId}_${idx}_${safeName}`);
      const sourceFile = new File(item.uri);
      if (destFile.exists) {
        destFile.delete();
      }
      sourceFile.copy(destFile);
      return {
        ...item,
        uri: destFile.uri,
      };
    } catch {
      // Fallback to original URI if copy fails
      return item;
    }
  });
}

/**
 * Cleans up locally cached offline evidence files after a successful sync.
 */
export function deleteLocalEvidenceFiles(files: EvidenceFile[]): void {
  for (const item of files) {
    try {
      if (!item.uri.includes(OFFLINE_EVIDENCE_DIR_NAME)) continue;
      const file = new File(item.uri);
      if (file.exists) {
        file.delete();
      }
    } catch {
      // Ignore cleanup errors
    }
  }
}
