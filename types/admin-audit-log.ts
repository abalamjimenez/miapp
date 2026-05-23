export type AdminAuditLogItem = {
  id: string;
  createdAt: string;
  action: string;
  targetType: string | null;
  targetId: string | null;
  targetEmail: string | null;
  metadata: Record<string, unknown>;
  actorUserId: string | null;
  actorEmail: string | null;
  actorFullName: string | null;
};
