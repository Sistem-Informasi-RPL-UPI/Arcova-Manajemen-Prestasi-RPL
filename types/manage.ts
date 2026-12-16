
export interface CategoryOption {
  value: string;
  poin?: number;
}

export interface CategoryField {
  questionType: string;
  order?: number;
  showInTable?: boolean;
  payload?: CategoryOption[];
  showConditional?: Record<string, string>;
  matchTo?: string;
  column?: Record<
    string,
    {
      type: string;
      unique?: boolean;
      value?: string[];
    }
  >;
}

export interface Category {
  id: string;
  title: string;
  icon?: string | null;
  format: Record<string, CategoryField>;
  calculationMethod: string;
  calculation: unknown;
  _count: {
    achievements: number;
  };
}
