import {
  Award,
  BookOpen,
  Briefcase,
  Camera,
  Code,
  Dumbbell,
  FlaskConical,
  Gamepad2,
  Globe,
  GraduationCap,
  HeartHandshake,
  Landmark,
  Layers3,
  Lightbulb,
  Medal,
  Mic,
  Microscope,
  Music,
  Palette,
  Rocket,
  ScrollText,
  Star,
  Target,
  Trophy,
  Users,
  type LucideIcon,
} from "lucide-react";

export interface CategoryIconOption {
  /** Kunci yang disimpan di database (kolom category.icon) */
  key: string;
  label: string;
  icon: LucideIcon;
}

/**
 * Daftar ikon yang bisa dipilih admin untuk sebuah kategori.
 * Menambah ikon baru: impor di atas, lalu tambahkan satu baris di sini.
 * Jangan mengubah `key` ikon yang sudah dipakai, karena tersimpan di database.
 */
export const CATEGORY_ICONS: CategoryIconOption[] = [
  { key: "trophy", label: "Piala", icon: Trophy },
  { key: "medal", label: "Medali", icon: Medal },
  { key: "award", label: "Penghargaan", icon: Award },
  { key: "star", label: "Bintang", icon: Star },
  { key: "target", label: "Target", icon: Target },
  { key: "graduation-cap", label: "Akademik", icon: GraduationCap },
  { key: "book-open", label: "Buku", icon: BookOpen },
  { key: "lightbulb", label: "Ide", icon: Lightbulb },
  { key: "rocket", label: "Inovasi", icon: Rocket },
  { key: "microscope", label: "Penelitian", icon: Microscope },
  { key: "flask-conical", label: "Sains", icon: FlaskConical },
  { key: "code", label: "Teknologi", icon: Code },
  { key: "users", label: "Organisasi", icon: Users },
  { key: "briefcase", label: "Profesi", icon: Briefcase },
  { key: "scroll-text", label: "Sertifikat", icon: ScrollText },
  { key: "heart-handshake", label: "Sosial", icon: HeartHandshake },
  { key: "globe", label: "Internasional", icon: Globe },
  { key: "landmark", label: "Kelembagaan", icon: Landmark },
  { key: "palette", label: "Seni", icon: Palette },
  { key: "music", label: "Musik", icon: Music },
  { key: "mic", label: "Debat dan pidato", icon: Mic },
  { key: "camera", label: "Media", icon: Camera },
  { key: "dumbbell", label: "Olahraga", icon: Dumbbell },
  { key: "gamepad", label: "Esports", icon: Gamepad2 },
];

/** Ikon bawaan kalau kategori belum memilih ikon. */
export const DEFAULT_CATEGORY_ICON: LucideIcon = Layers3;

export function getCategoryIcon(key?: string | null): LucideIcon {
  return CATEGORY_ICONS.find((item) => item.key === key)?.icon ?? DEFAULT_CATEGORY_ICON;
}