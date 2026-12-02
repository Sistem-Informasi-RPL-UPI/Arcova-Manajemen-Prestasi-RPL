"use client";

import { useState } from "react";
import { X } from "lucide-react";

import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";

import type { DragEndEvent } from "@dnd-kit/core";

import {
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
  arrayMove,
} from "@dnd-kit/sortable";

import { CSS } from "@dnd-kit/utilities";

import {
  AddButton,
  CollapsedTitle,
  FieldHeader,
  FormFieldCard,
  GripButton,
  StandardFooter,
  numberInputReset,
} from "../shared";

import type { FieldCommonProps, FieldOption } from "../types";
import { uid } from "../utils";

interface DropdownFieldProps extends FieldCommonProps {
  options: FieldOption[];
  onOptionsChange: (options: FieldOption[]) => void;
  showPoints?: boolean;
}

function PointsChip({
  value,
  onChange,
}: {
  value: number;
  onChange?: (value: number) => void;
}) {
  return (
    <div className="flex items-center gap-2 rounded-lg bg-white px-3 py-1.5">
      <span className="text-[11px] font-bold tracking-wide text-[#1C6586]">
        POIN:
      </span>

      {onChange ? (
        <input
          type="number"
          min={0}
          value={value}
          onChange={(e) =>
            onChange(Math.max(0, Number(e.target.value) || 0))
          }
          aria-label="Poin opsi"
          className={`w-12 rounded-md bg-[#F2F3FF] py-1 text-center text-sm font-bold text-[#0101B7] outline-none focus:ring-2 focus:ring-[#0101B7]/20 ${numberInputReset}`}
        />
      ) : (
        <span className="min-w-12 rounded-md bg-[#F2F3FF] px-2 py-1 text-center text-sm font-bold text-[#0101B7]">
          {value}
        </span>
      )}

      <span className="text-xs text-[#3A3F55]">Pts</span>
    </div>
  );
}

function SortableOption({
  option,
  index,
  focusId,
  showPoints,
  updateOption,
  removeOption,
}: {
  option: FieldOption;
  index: number;
  focusId: string | null;
  showPoints: boolean;
  updateOption: (
    id: string,
    value: Partial<FieldOption>
  ) => void;
  removeOption: (id: string) => void;
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    setActivatorNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: option.id,
  });

  return (
    <li
      ref={setNodeRef}
      style={{
        transform: CSS.Transform.toString(transform),
        transition,
      }}
      className={`flex items-center gap-3 rounded-xl bg-[#FAFAFF] py-2 pl-3 pr-4 ${
        isDragging ? "relative z-10 opacity-50 shadow-lg" : ""
      }`}
    >
      <GripButton
        label={`Geser opsi ${option.label || index + 1}`}
        dragRef={setActivatorNodeRef}
        dragProps={{
          ...attributes,
          ...listeners,
        }}
      />

      <input
        type="text"
        value={option.label}
        autoFocus={option.id === focusId}
        onChange={(e) =>
          updateOption(option.id, {
            label: e.target.value,
          })
        }
        placeholder={`Pilihan ${index + 1}`}
        aria-label={`Label opsi ${index + 1}`}
        className="min-w-0 flex-1 bg-transparent px-2 py-1.5 text-[15px] text-[#1C2438] outline-none placeholder:text-[#ACADB1]"
      />

      {showPoints && (
        <PointsChip
          value={option.points ?? 0}
          onChange={(points) =>
            updateOption(option.id, { points })
          }
        />
      )}

      <button
        type="button"
        onClick={() => removeOption(option.id)}
        aria-label={`Hapus opsi ${option.label || index + 1}`}
        className="rounded p-0.5 text-[#6B6F85] transition hover:text-red-600"
      >
        <X className="size-[18px]" aria-hidden="true" />
      </button>
    </li>
  );
}

export default function DropdownField({
  options,
  onOptionsChange,
  showPoints = false,
  dragProps,
  dragRef,
  ...field
}: DropdownFieldProps) {
  const [focusId, setFocusId] = useState<string | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 5,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const addOption = () => {
    const id = uid();

    setFocusId(id);

    onOptionsChange([
      ...options,
      {
        id,
        label: "",
        points: 0,
      },
    ]);
  };

  const updateOption = (
    id: string,
    value: Partial<FieldOption>
  ) => {
    onOptionsChange(
      options.map((option) =>
        option.id === id
          ? { ...option, ...value }
          : option
      )
    );
  };

  const removeOption = (id: string) => {
    onOptionsChange(
      options.filter((option) => option.id !== id)
    );
  };

  const handleOptionDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;

    if (!over || active.id === over.id) return;

    const oldIndex = options.findIndex(
      (option) => option.id === active.id
    );

    const newIndex = options.findIndex(
      (option) => option.id === over.id
    );

    if (oldIndex !== -1 && newIndex !== -1) {
      onOptionsChange(
        arrayMove(options, oldIndex, newIndex)
      );
    }
  };

  return (
    <FormFieldCard
      id={field.id}
      active={field.active}
      collapsed={field.collapsed}
      onActivate={field.onActivate}
      logicLabel={field.logicLabel}
      onRemoveLogic={field.onRemoveLogic}
      dragProps={dragProps}
      dragRef={dragRef}
      footer={<StandardFooter {...field} />}
    >
      {field.collapsed ? (
        <>
          <CollapsedTitle title={field.title} />

          {options.length > 0 && (
            <ul className="mt-4 space-y-2">
              {options.map((option) => (
                <li
                  key={option.id}
                  className="flex items-center justify-between gap-3 rounded-xl bg-[#FAFAFF] px-4 py-3"
                >
                  <span className="text-[15px] text-[#1C2438]">
                    {option.label || "Opsi tanpa label"}
                  </span>

                  {showPoints && (
                    <PointsChip value={option.points ?? 0} />
                  )}
                </li>
              ))}
            </ul>
          )}
        </>
      ) : (
        <>
          <FieldHeader {...field} />

          {options.length > 0 && (
            <DndContext
              sensors={sensors}
              collisionDetection={closestCenter}
              onDragEnd={handleOptionDragEnd}
            >
              <SortableContext
                items={options.map((option) => option.id)}
                strategy={verticalListSortingStrategy}
              >
                <ul className="space-y-2">
                  {options.map((option, index) => (
                    <SortableOption
                      key={option.id}
                      option={option}
                      index={index}
                      focusId={focusId}
                      showPoints={showPoints}
                      updateOption={updateOption}
                      removeOption={removeOption}
                    />
                  ))}
                </ul>
              </SortableContext>
            </DndContext>
          )}

          <div className={options.length > 0 ? "mt-3" : ""}>
            <AddButton onClick={addOption}>
              Tambah Opsi Pilihan
            </AddButton>
          </div>
        </>
      )}
    </FormFieldCard>
  );
}
