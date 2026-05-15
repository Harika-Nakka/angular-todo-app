export interface Todo {
  id: number;
  title: string;
  completed: boolean;

  // UI-only fields (not in DB)
  isEditing?: boolean;
  editTitle?: string;
  originalCompleted?: boolean;
}