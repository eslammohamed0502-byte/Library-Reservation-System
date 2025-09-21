import { auth } from "google-auth-library";
import z from "zod"



export const addOneBookSchema = {
  body: z.object({
    title: z.string().min(1).max(255),
    author: z.string().min(1).max(255),
    genre: z.string().min(1).max(100),
    publishedYear: z.number().int().min(0).max(new Date().getFullYear()),
    ISBN: z.string().regex(/^(97(8|9))?\d{9}(\d|X)$/),
    publisher: z.string().min(1).max(255),
    coverImageUrl: z.string().url().optional(),
    copiesTotal: z.number().int().min(1)
  }).required()
};


export const addManyBooksSchema = {
  body: z.array(addOneBookSchema.body)
}

export const updateOneBookSchema = {
  body: z.object({
    title: z.string().min(1).max(255).optional(),
    author: z.string().min(1).max(255).optional(),
    genre: z.string().min(1).max(100).optional(),
    publishedYear: z.number().int().min(0).max(new Date().getFullYear()).optional(),
    ISBN: z.string().regex(/^(97(8|9))?\d{9}(\d|X)$/).optional(),
    publisher: z.string().min(1).max(255).optional(),
    coverImageUrl: z.string().url().optional(),
    copiesTotal: z.number().int().min(1).optional()
  }).partial()
}

export const updateBookImageSchema = {
  body: z.object({
    coverImageUrl: z.string().url()
  }).required()
}


export type AddOneBookType = z.infer<typeof addOneBookSchema.body>;
export type AddManyBooksType = z.infer<typeof addManyBooksSchema.body>;
export type UpdateOneBookType = z.infer<typeof updateOneBookSchema.body>;
export type UpdateBookImageType = z.infer<typeof updateBookImageSchema.body>;