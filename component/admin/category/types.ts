export interface Category {
    id: string;
    name: string;
    displayId: string;
    isDisplayed: boolean;
}

export interface Group {
    id: string;
    code: string;
    name: string;
    order: number;
    categories: Category[];
}

export interface DeleteTarget {
    type: "group" | "category";
    groupId: string;
    categoryId?: string;
    name: string;
}
