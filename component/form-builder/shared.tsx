"use client";

import type {
  ButtonHTMLAttributes,
  KeyboardEvent,
  ReactNode,
} from "react";

import {
  ChevronDown,
  CirclePlus,
  GripVertical,
  Info,
  Split,
  Trash2,
  X,
} from "lucide-react";

import FieldTypeSelect from "./fields/FieldTypeSelect";
import TitleField from "./fields/TitleField";
import type { FieldCommonProps } from "./types";
import { cn } from "./utils";

export const PRIMARY = "#2032B5";

export const numberInputReset =
  "[appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none";

export function CaretIcon({
  className,
}: {
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className={cn("size-5", className)}
      fill="currentColor"
    >
      <path d="M7 10l5 5 5-5H7z" />
    </svg>
  );
}

export function GripButton({
  label,
  onMoveUp,
  onMoveDown,
  className,
  dragProps,
  dragRef,
}: {
  label: string;
  onMoveUp?: () => void;
  onMoveDown?: () => void;
  className?: string;
  dragProps?: Partial<ButtonHTMLAttributes<HTMLButtonElement>>;
  dragRef?: (element: HTMLButtonElement | null) => void;
}) {
  const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (event.key === "ArrowUp" && onMoveUp) {
      event.preventDefault();
      onMoveUp();
    }

    if (event.key === "ArrowDown" && onMoveDown) {
      event.preventDefault();
      onMoveDown();
    }
  };

  return (
    <button
      ref={dragRef}
      type="button"
      aria-label={label}
      title="Tarik untuk mengubah urutan"
      onKeyDown={onKeyDown}
      className={cn(
        "inline-flex size-7 touch-none select-none items-center justify-center rounded-lg text-[#A6AEC4] transition",
        "cursor-grab active:cursor-grabbing",
        "hover:bg-[#F0F2FF] hover:text-[#2032B5]",
        "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2032B5]",
        className
      )}
      {...dragProps}
    >
      <GripVertical className="size-4" aria-hidden="true" />
    </button>
  );
}

export function LogicBanner({
  label,
  onRemove,
}: {
  label: string;
  onRemove?: () => void;
}) {
  return (
    <div className="mb-5 flex items-center gap-3 rounded-xl border border-[#D9EAFE] bg-[#EFF8FF] px-4 py-3">
      <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-white text-[#176B92]">
        <Split className="size-4" aria-hidden="true" />
      </span>

      <div className="min-w-0 flex-1">
        <p className="mb-0.5 text-[10px] font-bold uppercase tracking-wider text-[#6B91A7]">
          Conditional Logic
        </p>
        <code className="block truncate text-xs font-bold text-[#0B4770]">
          {label}
        </code>
      </div>

      {onRemove && (
        <button
          type="button"
          onClick={onRemove}
          aria-label="Hapus logika"
          title="Hapus logika"
          className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg text-[#6B91A7] transition hover:bg-white hover:text-red-600"
        >
          <X className="size-4" aria-hidden="true" />
        </button>
      )}
    </div>
  );
}

export function FormFieldCard({
  id,
  children,
  footer,
  active = false,
  collapsed = false,
  onActivate,
  logicLabel,
  onRemoveLogic,
  onMoveUp,
  onMoveDown,
  dragProps,
  dragRef,
}: {
  id?: string;
  children: ReactNode;
  footer?: ReactNode;
  active?: boolean;
  collapsed?: boolean;
  onActivate?: () => void;
  logicLabel?: string | null;
  onRemoveLogic?: () => void;
  onMoveUp?: () => void;
  onMoveDown?: () => void;
  dragProps?: Partial<ButtonHTMLAttributes<HTMLButtonElement>>;
  dragRef?: (element: HTMLButtonElement | null) => void;
}) {
  return (
    <section
      id={id ? `field-${id}` : undefined}
      onClick={onActivate}
      onFocusCapture={onActivate}
      className={cn(
        "group/card relative rounded-2xl border bg-white transition-all duration-200",
        active
          ? "border-[#AEBBFF] shadow-[0_8px_28px_rgba(1,1,183,0.10)]"
          : "border-[#E8ECF5] shadow-[0_3px_14px_rgba(30,50,100,0.045)] hover:border-[#D7DDF0] hover:shadow-[0_6px_20px_rgba(30,50,100,0.07)]",
        collapsed && "cursor-pointer"
      )}
    >
      {active && (
        <span
          aria-hidden="true"
          className="absolute inset-y-5 left-0 w-1 rounded-r-full bg-[#2032B5]"
        />
      )}

      <div
        className={cn(
          "relative px-5 pb-5 pt-3 sm:px-6 sm:pb-6",
          active && "sm:pl-7"
        )}
      >
        <div className="mb-2 flex justify-center">
          <GripButton
            label="Geser pertanyaan"
            onMoveUp={onMoveUp}
            onMoveDown={onMoveDown}
            dragProps={dragProps}
            dragRef={dragRef}
            className={cn(
              "opacity-0 group-hover/card:opacity-100 focus-visible:opacity-100",
              active && "opacity-70"
            )}
          />
        </div>

        {logicLabel && (
          <LogicBanner
            label={logicLabel}
            onRemove={onRemoveLogic}
          />
        )}

        {children}
      </div>

      {!collapsed && footer}
    </section>
  );
}

export function FieldHeader({
  id,
  title,
  onTitleChange,
  type,
  onTypeChange,
  below,
}: Pick<
  FieldCommonProps,
  "id" | "title" | "onTitleChange" | "type" | "onTypeChange"
> & {
  below?: ReactNode;
}) {
  return (
    <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between sm:gap-5">
      <div className="min-w-0 flex-1">
        <div className="-ml-3">
          <TitleField
            id={`field-title-${id}`}
            value={title}
            onChange={onTitleChange}
          />
        </div>

        {below && <div className="mt-2">{below}</div>}
      </div>

      <div className="w-full sm:w-[230px] sm:pt-0.5">
        <FieldTypeSelect
          value={type}
          onChange={onTypeChange}
        />
      </div>
    </div>
  );
}

export function CollapsedTitle({
  title,
}: {
  title: string;
}) {
  return (
    <h3
      className={cn(
        "break-words text-lg font-semibold leading-snug sm:text-xl",
        title ? "text-[#17213A]" : "text-[#A6AEC4]"
      )}
    >
      {title || "Judul Input"}
    </h3>
  );
}

export function ToggleSwitch({
  checked,
  onChange,
  children,
}: {
  checked: boolean;
  onChange: (value: boolean) => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className="inline-flex items-center gap-2.5 text-left text-xs font-medium text-[#48536B] transition hover:text-[#17213A]"
    >
      {children}

      <span
        className={cn(
          "relative h-5 w-9 shrink-0 rounded-full transition-colors",
          checked ? "bg-[#2032B5]" : "bg-[#C9CEDB]"
        )}
      >
        <span
          className={cn(
            "absolute left-0.5 top-0.5 size-4 rounded-full bg-white shadow-sm transition-transform",
            checked && "translate-x-4"
          )}
        />
      </span>
    </button>
  );
}

export function FieldFooter({
  showInManageTable = false,
  onShowInManageTableChange,
  onAddLogic,
  onDelete,
  hasLogic = false,
}: {
  showInManageTable?: boolean;
  onShowInManageTableChange?: (value: boolean) => void;
  onAddLogic?: () => void;
  onDelete?: () => void;
  hasLogic?: boolean;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-b-2xl border-t border-[#EEF0F6] bg-[#FBFCFF] px-5 py-4 sm:px-6">
      <span
        className="inline-flex items-center gap-2 text-xs text-[#929AAF]"
        title="Atur judul, tipe, dan tampilan field ini."
      >
        <Info className="size-4" aria-hidden="true" />
        <span className="hidden sm:inline">Pengaturan pertanyaan</span>
      </span>

      <div className="ml-auto flex flex-wrap items-center gap-3 sm:gap-4">
        {onAddLogic && (
          <button
            type="button"
            onClick={onAddLogic}
            aria-label="Tambah logika"
            title={hasLogic ? "Ubah logika" : "Tambah logika"}
            className={cn(
              "inline-flex size-9 items-center justify-center rounded-xl transition",
              hasLogic
                ? "bg-[#E8F4FF] text-[#0875A5]"
                : "text-[#727C94] hover:bg-[#EEF0FF] hover:text-[#2032B5]"
            )}
          >
            <Split className="size-[18px]" aria-hidden="true" />
          </button>
        )}

        {onDelete && (
          <button
            type="button"
            onClick={onDelete}
            aria-label="Hapus field"
            title="Hapus field"
            className="inline-flex size-9 items-center justify-center rounded-xl text-[#727C94] transition hover:bg-red-50 hover:text-red-600"
          >
            <Trash2 className="size-[18px]" aria-hidden="true" />
          </button>
        )}

        {onShowInManageTableChange && (
          <>
            <span
              className="hidden h-6 w-px bg-[#E5E9F1] sm:block"
              aria-hidden="true"
            />

            <ToggleSwitch
              checked={showInManageTable}
              onChange={onShowInManageTableChange}
            >
              Tampilkan di Tabel Manage User
            </ToggleSwitch>
          </>
        )}
      </div>
    </div>
  );
}

export function StandardFooter(props: FieldCommonProps) {
  return (
    <FieldFooter
      showInManageTable={props.showInManageTable}
      onShowInManageTableChange={props.onShowInManageTableChange}
      onAddLogic={props.onAddLogic}
      hasLogic={!!props.logicLabel}
      onDelete={props.onDelete}
    />
  );
}

export function SelectBox({
  value,
  onChange,
  children,
  caret = "solid",
  className,
  id,
  ariaLabel,
}: {
  value: string;
  onChange: (value: string) => void;
  children: ReactNode;
  caret?: "solid" | "chevron";
  className?: string;
  id?: string;
  ariaLabel?: string;
}) {
  return (
    <div className={cn("relative w-full", className)}>
      <select
        id={id}
        aria-label={ariaLabel}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className={cn(
          "h-11 w-full appearance-none rounded-xl border border-[#E3E8F4]",
          "bg-[#F5F7FF] px-4 pr-10 text-sm font-medium text-[#25314A]",
          "outline-none transition",
          "hover:border-[#C8D0F2]",
          "focus:border-[#AEBBFF] focus:bg-white focus:ring-4 focus:ring-[#2032B5]/[0.07]"
        )}
      >
        {children}
      </select>

      <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[#66718B]">
        {caret === "solid" ? (
          <CaretIcon />
        ) : (
          <ChevronDown className="size-4" aria-hidden="true" />
        )}
      </span>
    </div>
  );
}

export function AddButton({
  children,
  onClick,
  variant = "soft",
}: {
  children: ReactNode;
  onClick: () => void;
  variant?: "soft" | "ghost";
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "inline-flex items-center gap-2 rounded-xl text-sm font-bold transition",
        "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2032B5]",
        variant === "soft"
          ? "bg-[#EEF0FF] px-4 py-2.5 text-[#2032B5] hover:bg-[#E2E6FF]"
          : "px-1 py-1.5 text-[#2032B5] hover:text-[#09098E]"
      )}
    >
      <CirclePlus className="size-[18px]" aria-hidden="true" />
      {children}
    </button>
  );
}
