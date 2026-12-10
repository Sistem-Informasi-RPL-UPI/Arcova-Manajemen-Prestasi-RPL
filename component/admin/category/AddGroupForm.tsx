"use client";

import { Check, X } from "lucide-react";

interface AddGroupFormProps {
    newGroupCode: string;
    newGroupName: string;
    setNewGroupName: (value: string) => void;
    saveNewGroup: () => void;
    cancelAddGroup: () => void;
}

export default function AddGroupForm({
    newGroupCode,
    newGroupName,
    setNewGroupName,
    saveNewGroup,
    cancelAddGroup,
}: AddGroupFormProps) {
    return (
        <form
            onSubmit={(e) => {
                e.preventDefault();
                saveNewGroup();
            }}
            className="flex flex-col justify-between gap-4 rounded-xl border border-dashed border-[#3B82F6] bg-white px-5 py-5 sm:flex-row sm:items-center md:px-6"
        >
            <div className="flex min-w-0 flex-1 items-center gap-3">
                <span className="shrink-0 rounded-lg bg-[#2032B5] px-3 py-1 text-xs font-extrabold tracking-wider text-white">
                    GROUP {newGroupCode}
                </span>

                <input
                    autoFocus
                    type="text"
                    value={newGroupName}
                    onChange={(e) => setNewGroupName(e.target.value)}
                    placeholder="Masukkan nama group..."
                    className="h-9 min-w-0 flex-1 border-b-2 border-[#2032B5] bg-transparent px-1 text-sm font-semibold text-[#1E293B] outline-none placeholder:font-normal placeholder:text-[#A0AEC0]"
                    required
                />
            </div>

            <div className="flex shrink-0 items-center gap-3">
                <button
                    type="submit"
                    className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#2032B5] px-4 text-xs font-bold text-white transition hover:bg-[#182696]"
                >
                    <Check size={16} />
                    Simpan
                </button>

                <button
                    type="button"
                    onClick={cancelAddGroup}
                    className="rounded-lg p-2 text-[#94A3B8] transition hover:bg-red-50 hover:text-red-500"
                >
                    <X size={18} />
                </button>
            </div>
        </form>
    );
}
