
import { NextRequest, NextResponse } from "next/server";
import { unlink } from "node:fs/promises";
import path from "node:path";

import { prisma } from "@/lib/prisma";
import { requireAdminSession } from "@/lib/auth-session";
import {
  BlobUploadError,
  deleteBlobFileByUrl,
  isManagedBlobUrl,
  uploadFileToBlob,
} from "@/lib/blob-upload";

type RouteContext = {
  params: Promise<{ id: string }>;
};

// PUT: Edit data contest dan ubah status tampil/sembunyi
export async function PUT(
  request: NextRequest,
  { params }: RouteContext
) {
  const { id } = await params;
  let newFilePath: string | null = null;

  try {
    const auth = await requireAdminSession();
    if (auth.errorResponse) return auth.errorResponse;

    const existingContest = await prisma.contest.findUnique({
      where: { id },
    });

    if (!existingContest) {
      return NextResponse.json(
        { success: false, message: "Contest tidak ditemukan." },
        { status: 404 }
      );
    }

    const contentType = request.headers.get("content-type") || "";

    let title: string | undefined;
    let deadline: string | undefined;
    let link: string | undefined;
    let isDisplayed: boolean | undefined;
    let thumbnail: File | null = null;

    if (contentType.includes("multipart/form-data")) {
      const formData = await request.formData();

      const titleValue = formData.get("title");
      const deadlineValue = formData.get("deadline");
      const linkValue = formData.get("link");
      const displayValue = formData.get("isDisplayed");
      const thumbnailValue = formData.get("thumbnail");

      if (titleValue !== null) {
        if (typeof titleValue !== "string" || !titleValue.trim()) {
          return NextResponse.json(
            { success: false, message: "Judul tidak valid." },
            { status: 400 }
          );
        }
        title = titleValue.trim();
      }

      if (deadlineValue !== null) {
        if (typeof deadlineValue !== "string" || !deadlineValue) {
          return NextResponse.json(
            { success: false, message: "Deadline tidak valid." },
            { status: 400 }
          );
        }
        deadline = deadlineValue;
      }

      if (linkValue !== null) {
        if (typeof linkValue !== "string" || !linkValue.trim()) {
          return NextResponse.json(
            { success: false, message: "Link tidak valid." },
            { status: 400 }
          );
        }
        link = linkValue.trim();
      }

      if (displayValue !== null) {
        if (displayValue !== "true" && displayValue !== "false") {
          return NextResponse.json(
            { success: false, message: "Status tidak valid." },
            { status: 400 }
          );
        }
        isDisplayed = displayValue === "true";
      }

      if (thumbnailValue instanceof File && thumbnailValue.size > 0) {
        thumbnail = thumbnailValue;
      }
    } else {
      const body = await request.json();

      if (body.title !== undefined) {
        if (typeof body.title !== "string" || !body.title.trim()) {
          return NextResponse.json(
            { success: false, message: "Judul tidak valid." },
            { status: 400 }
          );
        }
        title = body.title.trim();
      }

      if (body.deadline !== undefined) {
        if (typeof body.deadline !== "string" || !body.deadline) {
          return NextResponse.json(
            { success: false, message: "Deadline tidak valid." },
            { status: 400 }
          );
        }
        deadline = body.deadline;
      }

      if (body.link !== undefined) {
        if (typeof body.link !== "string" || !body.link.trim()) {
          return NextResponse.json(
            { success: false, message: "Link tidak valid." },
            { status: 400 }
          );
        }
        link = body.link.trim();
      }

      if (body.isDisplayed !== undefined) {
        if (typeof body.isDisplayed !== "boolean") {
          return NextResponse.json(
            { success: false, message: "Status tidak valid." },
            { status: 400 }
          );
        }
        isDisplayed = body.isDisplayed;
      }
    }

    if (
      title === undefined &&
      deadline === undefined &&
      link === undefined &&
      isDisplayed === undefined &&
      thumbnail === null
    ) {
      return NextResponse.json(
        { success: false, message: "Tidak ada data yang diubah." },
        { status: 400 }
      );
    }

    let deadlineDate: Date | undefined;

    if (deadline !== undefined) {
      deadlineDate = new Date(deadline);

      if (Number.isNaN(deadlineDate.getTime())) {
        return NextResponse.json(
          { success: false, message: "Format deadline tidak valid." },
          { status: 400 }
        );
      }
    }

    let validLink: string | undefined;

    if (link !== undefined) {
      try {
        const parsedLink = new URL(link);

        if (!["http:", "https:"].includes(parsedLink.protocol)) {
          throw new Error("Invalid protocol");
        }

        validLink = parsedLink.toString();
      } catch {
        return NextResponse.json(
          { success: false, message: "Link contest tidak valid." },
          { status: 400 }
        );
      }
    }

    let thumbnailPath: string | undefined;

    if (thumbnail) {
      const uploaded = await uploadFileToBlob(thumbnail, {
        folder: "contest",
        allowedMimeTypes: ["image/jpeg", "image/png", "image/webp"],
      });
      newFilePath = uploaded.url;
      thumbnailPath = uploaded.url;
    }

    const updatedContest = await prisma.contest.update({
      where: { id },
      data: {
        ...(title !== undefined && { title }),
        ...(deadlineDate !== undefined && { deadline: deadlineDate }),
        ...(validLink !== undefined && { link: validLink }),
        ...(isDisplayed !== undefined && { isDisplayed }),
        ...(thumbnailPath !== undefined && { thumbnail: thumbnailPath }),
      },
    });

    // Hapus thumbnail lama jika diganti
    if (thumbnailPath) {
      if (isManagedBlobUrl(existingContest.thumbnail)) {
        await deleteBlobFileByUrl(existingContest.thumbnail);
      } else if (existingContest.thumbnail.startsWith("/uploads/contest/")) {
        const oldFileName = path.basename(existingContest.thumbnail);
        const oldFilePath = path.join(
          process.cwd(),
          "public",
          "uploads",
          "contest",
          oldFileName
        );

        await unlink(oldFilePath).catch(() => {});
      }
    }

    return NextResponse.json({
      success: true,
      message: "Contest berhasil diperbarui.",
      data: updatedContest,
    });
  } catch (error) {
    if (newFilePath) {
      await deleteBlobFileByUrl(newFilePath);
    }

    if (error instanceof BlobUploadError) {
      return NextResponse.json(
        { success: false, message: error.message },
        { status: error.status }
      );
    }

    console.error("PUT /api/contest/[id]:", error);

    return NextResponse.json(
      { success: false, message: "Gagal memperbarui contest." },
      { status: 500 }
    );
  }
}

// DELETE: Menghapus contest
export async function DELETE(
  request: NextRequest,
  { params }: RouteContext
) {
  const { id } = await params;

  try {
    const auth = await requireAdminSession();
    if (auth.errorResponse) return auth.errorResponse;

    const existingContest = await prisma.contest.findUnique({
      where: { id },
    });

    if (!existingContest) {
      return NextResponse.json(
        { success: false, message: "Contest tidak ditemukan." },
        { status: 404 }
      );
    }

    await prisma.contest.delete({
      where: { id },
    });

    // Hapus file thumbnail yang diunggah (Vercel Blob maupun file lokal lama)
    if (isManagedBlobUrl(existingContest.thumbnail)) {
      await deleteBlobFileByUrl(existingContest.thumbnail);
    } else if (existingContest.thumbnail.startsWith("/uploads/contest/")) {
      const fileName = path.basename(existingContest.thumbnail);
      const filePath = path.join(
        process.cwd(),
        "public",
        "uploads",
        "contest",
        fileName
      );

      await unlink(filePath).catch(() => {});
    }

    return NextResponse.json({
      success: true,
      message: "Contest berhasil dihapus.",
    });
  } catch (error) {
    console.error("DELETE /api/contest/[id]:", error);

    return NextResponse.json(
      { success: false, message: "Gagal menghapus contest." },
      { status: 500 }
    );
  }
}
