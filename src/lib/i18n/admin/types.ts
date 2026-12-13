export type AdminCopy = {
  title: string;
  description?: string;
  labels: Record<string, string>;
  statuses?: Record<string, string>;
  errors?: Record<string, string>;
  empty?: Record<string, string>;
};
