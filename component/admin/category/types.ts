export interface Category {
    id: string;
    name: string;
    icon: string | null;
    displayId: string;
    isDisplayed: boolean;
    achievementCount?: number;
}

export interface Group {
    id: string;
    code: string;
    name: string;
    order: number;
    categories: Category[];
}

export interface DeleteTarget {
    type: "group" | "category" | "clear_achievements";
    groupId: string;
    categoryId?: string;
    name: string;
    count?: number;
}
