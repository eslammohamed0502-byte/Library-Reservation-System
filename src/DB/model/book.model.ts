import mongoose,{ Schema, Types } from "mongoose";



export interface IBook {
    userId: Types.ObjectId,
    title: string,
    author: string,
    genre: string,
    publishedYear?: number,
    ISBN:string,
    publisher?: string,
    copiesTotal: number,
    copiesAvailable: number,
    coverImageUrl?: string,
    isDeleted?: boolean,
    available: boolean,
    createdAt?: Date,
    updatedAt?: Date
}

const bookSchema = new mongoose.Schema<IBook>({
    userId: { type:Schema.Types.ObjectId, ref: "User", required: true },
    title: { type: String, required: true, trim: true },
    author: { type: String, required: true, trim: true },
    genre: { type: String, required: true, trim: true },
    publishedYear: { type: Number, min: 0 },
    ISBN: { type: String, required: true, unique: true },
    publisher: { type: String, trim: true },
    copiesTotal: { type: Number, required: true, min: 0 },
    copiesAvailable: { type: Number, required: true, min: 0 },
    isDeleted: { type: Boolean, default: false },
    coverImageUrl: { type: String, trim: true },
    available: { type: Boolean, default: true }
    },{
    timestamps: true,
    toObject: { virtuals: true },
    toJSON: { virtuals: true }
})

export const bookModel = mongoose.models.Book || mongoose.model<IBook>("Book", bookSchema);