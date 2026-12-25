// src/features/offline-sync/types.ts
import { EvidenceFile } from "@/features/evidence";
import { SeverityLevel } from "@/shared/theme";

export interface SavedIncidentDraft {
  userId: number;
  title: string;
  location: string;
  departmentId: string;
  category: string;
  subcategory: string;
  customSubcategory: string;
  severity: SeverityLevel;
  description: string;
  occurredAt: string;
  files: EvidenceFile[];
  updatedAt: string;
}

export interface QueuedIncidentSubmission {
  id: string; // clientSubmissionId (UUID via expo-crypto)
  userId: number;
  title: string;
  description: string;
  severity: SeverityLevel;
  category: string;
  location: string;
  departmentId: number;
  occurredAt: string;
  files: EvidenceFile[];
  retryCount: number;
  lastError: string | null;
  createdAt: string;
}
