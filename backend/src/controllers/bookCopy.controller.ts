import { Request, Response } from "express";
import { StorageLocationNotFoundError } from "../services/book.service";
import * as bookCopyService from "../services/bookCopy.service";

export const createBookCopy = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const data = parseBookCopyData(req.body);
    if (!data.ok) {
      res.status(400).json({ message: data.message });
      return;
    }

    const copy = await bookCopyService.createBookCopy(id as string, data.value);

    if (!copy) {
      res.status(404).json({ message: "Book not found" });
      return;
    }

    res.status(201).json(copy);
  } catch (error) {
    if (error instanceof StorageLocationNotFoundError) {
      res.status(400).json({ message: "Storage location not found" });
      return;
    }

    res.status(500).json({
      message: "Failed to create book copy",
    });
  }
};

export const updateBookCopy = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const data = parseBookCopyData(req.body);
    if (!data.ok) {
      res.status(400).json({ message: data.message });
      return;
    }

    const copy = await bookCopyService.updateBookCopy(id as string, data.value);

    if (!copy) {
      res.status(404).json({ message: "Book copy not found" });
      return;
    }

    res.json(copy);
  } catch (error) {
    if (error instanceof StorageLocationNotFoundError) {
      res.status(400).json({ message: "Storage location not found" });
      return;
    }

    res.status(500).json({
      message: "Failed to update book copy",
    });
  }
};

export const deleteBookCopy = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const copy = await bookCopyService.deleteBookCopy(id as string);

    if (!copy) {
      res.status(404).json({ message: "Book copy not found" });
      return;
    }

    res.json(copy);
  } catch {
    res.status(500).json({
      message: "Failed to delete book copy",
    });
  }
};

function parseBookCopyData(body: unknown):
  | {
      ok: true;
      value: {
        storageLocationId?: number | null;
        condition?: string | null;
        notes?: string | null;
      };
    }
  | { ok: false; message: string } {
  if (typeof body !== "object" || body === null) {
    return { ok: true, value: {} };
  }

  const payload = body as Record<string, unknown>;
  const value: {
    storageLocationId?: number | null;
    condition?: string | null;
    notes?: string | null;
  } = {};

  if (payload.storageLocationId !== undefined) {
    const storageLocationId = parseStorageLocationId(payload.storageLocationId);
    if (!storageLocationId.ok) {
      return { ok: false, message: "Invalid storage location id" };
    }
    value.storageLocationId = storageLocationId.value ?? null;
  }

  if (payload.condition !== undefined) {
    const condition = parseOptionalText(payload.condition);
    if (!condition.ok) {
      return { ok: false, message: "Invalid condition" };
    }
    value.condition = condition.value;
  }

  if (payload.notes !== undefined) {
    const notes = parseOptionalText(payload.notes);
    if (!notes.ok) {
      return { ok: false, message: "Invalid notes" };
    }
    value.notes = notes.value;
  }

  return { ok: true, value };
}

function parseOptionalText(
  value: unknown,
): { ok: true; value: string | null } | { ok: false } {
  if (value === null) return { ok: true, value: null };
  if (typeof value !== "string") return { ok: false };

  const trimmed = value.trim();
  return { ok: true, value: trimmed === "" ? null : trimmed };
}

function parseStorageLocationId(
  value: unknown,
): { ok: true; value: number | null } | { ok: false } {
  if (value === null || value === "") return { ok: true, value: null };

  const parsed = typeof value === "number" ? value : typeof value === "string" ? Number(value) : NaN;
  if (!Number.isInteger(parsed) || parsed <= 0) return { ok: false };

  return { ok: true, value: parsed };
}
