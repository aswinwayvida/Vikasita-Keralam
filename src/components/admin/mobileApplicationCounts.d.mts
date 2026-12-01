type ApplicationStatusRecord = { ref: string; workflowStatus?: string; status?: string };
export function intakeStatus(application: ApplicationStatusRecord): "document_verification_completed" | "application_received" | null;
export function applicationMatchesStatus(application: ApplicationStatusRecord, selected: string): boolean;
export function applicationScope<T extends ApplicationStatusRecord>(records: T[], deletedRefs: string[], matchesScope: (record: T) => boolean): T[];
export function applicationCounts(records: ApplicationStatusRecord[]): { ready: number; pending: number };
