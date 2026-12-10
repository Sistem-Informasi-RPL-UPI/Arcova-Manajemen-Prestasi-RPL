export interface Category {
  id: string;
  name: string;
  isDisplayed?: boolean;
}

export interface Group {
  id: string;
  name: string;
  categories: Category[];
}

export interface DeleteTarget {
  type: "group" | "category";
  groupId: string;
  categoryId?: string;
  name: string;
}
