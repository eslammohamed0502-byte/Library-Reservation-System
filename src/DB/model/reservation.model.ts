import mongoose, { Types } from "mongoose";

export enum StatusOfReservation {
    reserved = "reserved",
    returned = "returned",
    overdue = "overdue",
    cancelled = "cancelled"
}

export interface IReservation {
    userId:Types.ObjectId,
    bookId:Types.ObjectId,
    startDate?: Date,
    endDate?: Date,
    notes?: string,
    status:StatusOfReservation,
    createdAt?: Date,
    updatedAt?: Date
}

const reservationSchema = new mongoose.Schema<IReservation>({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    bookId: { type: mongoose.Schema.Types.ObjectId, ref: "Book", required: true },
    startDate: { type: Date },
    endDate: { type: Date },
    notes: { type: String, trim: true },
    status: { type: String, enum:Object.values(StatusOfReservation), required: true, default: StatusOfReservation.reserved }
}, {
    timestamps: true,
    toObject: { virtuals: true },
    toJSON: { virtuals: true }
});

export const reservationModel = mongoose.models.Reservation || mongoose.model<IReservation>("Reservation", reservationSchema);