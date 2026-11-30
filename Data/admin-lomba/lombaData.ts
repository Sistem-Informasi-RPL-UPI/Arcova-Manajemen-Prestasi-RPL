
export type LombaStatus = "tayang" | "draft";

export interface Lomba {
  id: string;
  code: string;
  title: string;
  category: string;
  deadline: string;
  date: string;
  link: string;
  status: LombaStatus;
  banner: "blue" | "green" | "navy" | "dark";
  poster?: string;
}
