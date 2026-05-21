export const ITEM_STATUSES = ["active", "inactive", "archived"] as const;

export type ItemStatus = (typeof ITEM_STATUSES)[number];

export type Item = {
  id: string;
  user_id: string;
  title: string;
  description: string | null;
  price: number | null;
  duration_minutes: number | null;
  status: ItemStatus;
  created_at: string;
  updated_at: string;
};

export type ItemInsert = {
  user_id: string;
  title: string;
  description?: string | null;
  price?: number | null;
  duration_minutes?: number | null;
  status?: ItemStatus;
};

export type ItemUpdate = {
  title: string;
  description?: string | null;
  price?: number | null;
  duration_minutes?: number | null;
  status?: ItemStatus;
};
