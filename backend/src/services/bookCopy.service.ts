import { prisma } from "../lib/prisma";
import { StorageLocationNotFoundError } from "./book.service";

type BookCopyData = {
  storageLocationId?: number | null;
  condition?: string | null;
  notes?: string | null;
};

export const createBookCopy = async (bookId: string, data: BookCopyData) => {
  const parsedBookId = parseBookId(bookId);
  if (parsedBookId === null) return null;

  const book = await prisma.book.findUnique({
    where: { id: parsedBookId },
  });
  if (!book) return null;

  await assertStorageLocation(data.storageLocationId);

  return prisma.bookCopy.create({
    data: {
      bookId: parsedBookId,
      storageLocationId: data.storageLocationId,
      condition: data.condition,
      notes: data.notes,
    },
  });
};

export const updateBookCopy = async (id: string, data: BookCopyData) => {
  const existing = await prisma.bookCopy.findUnique({
    where: { id },
  });
  if (!existing) return null;

  await assertStorageLocation(data.storageLocationId);

  return prisma.bookCopy.update({
    where: { id },
    data,
  });
};

export const deleteBookCopy = async (id: string) => {
  const existing = await prisma.bookCopy.findUnique({
    where: { id },
  });
  if (!existing) return null;

  return prisma.bookCopy.delete({
    where: { id },
  });
};

function parseBookId(id: string): number | null {
  if (!/^\d+$/.test(id)) return null;

  const parsed = Number(id);
  if (!Number.isSafeInteger(parsed) || parsed <= 0) return null;

  return parsed;
}

async function assertStorageLocation(id: number | null | undefined) {
  if (id === undefined || id === null) return;

  const location = await prisma.storageLocation.findUnique({
    where: { id },
  });

  if (!location) {
    throw new StorageLocationNotFoundError();
  }
}
