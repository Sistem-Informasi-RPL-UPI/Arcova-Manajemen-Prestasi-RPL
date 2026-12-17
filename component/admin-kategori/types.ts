export interface Category {
  id: string;
  name: string;
  icon?: string | null;
  isDisplayed?: boolean;
  achievementCount?: number;
}

export interface Group {
  id: string;
  name: string;
  categories: Category[];
}

export interface DeleteTarget {
  type: "group" | "category" | "clear_achievements";
  groupId: string;
  categoryId?: string;
  name: string;
  count?: number;
}
