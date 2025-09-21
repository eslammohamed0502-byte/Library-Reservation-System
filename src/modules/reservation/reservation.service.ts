import { NextFunction, Request, Response } from "express"
import { reservationModel, StatusOfReservation } from "../../DB/model/reservation.model"
import { userModel } from "../../DB/model/user.model"
import { ReservationRepository } from "../../DB/repositories/reservation.repository"
import { UserRepository } from "../../DB/repositories/user.repository"
import { bookModel } from "../../DB/model/book.model"
import { BookRepository } from "../../DB/repositories/book.repository"
import { AppError } from "../../utils/classError"
import { createReservationSchemaType } from "../../validation/reservation.validation"


class ReservationService {

  private _userModel = new UserRepository(userModel)
 private _bookModel = new BookRepository(bookModel)
  private _reservation=new  ReservationRepository(reservationModel)
  constructor() {
  }
  createReservation=async(req: Request, res: Response, next: NextFunction)=>{
      const quantity: number = 1
      const {startDate, endDate, notes}:createReservationSchemaType = req.body;
      const idParam = req.params?.id;
      if (!idParam) {
        throw new AppError("Book id is required", 400);
      }
      const user = await this._userModel.findById(req.user?._id!);
      if (!user) {
        throw new AppError("User not found", 404);
      }
      const book = await this._bookModel.findById(idParam);
      if (!book) {
        throw new AppError("Book not found", 404);
      }
        if(book.copiesAvailable<1){
         throw new AppError(`Only ${book.copiesAvailable} copies available`, 400);
        }
 const reservations = [];
  for (let i = 0; i < quantity; i++) { 
    reservations.push(await this._reservation.createOneReservation({
      userId: req.user!._id,
      bookId: book._id,
      startDate,
      endDate,
      notes
    }));
  }
await this._bookModel.findByIdAndUpdate(book._id, {
  copiesAvailable: book.copiesAvailable - quantity
});
 return res.status(201).json({message:"Reservation created successfully",reservation:reservations})
  }

  getAllReservations=async(req: Request, res: Response, next: NextFunction)=>{
    const reservations = await this._reservation.getAllReservations();
    return res.status(200).json({message:"All reservations",reservations})
  }

  getReservationById=async(req: Request, res: Response, next: NextFunction)=>{
    const idParam = req.params?.id;
    if (!idParam) {
      throw new AppError("Reservation id is required", 400);
    }
    const reservation = await this._reservation.getReservationById(idParam);
    if (!reservation) {
      throw new AppError("Reservation not found", 404);
    }
    return res.status(200).json({message:"Reservation found",reservation})
  }

  getReservationsByUserId=async(req: Request, res: Response, next: NextFunction)=>{
    const userId = req.user?._id;
    if (!userId) {
      throw new AppError("Unauthorized", 401);
    }
    const reservations = await this._reservation.getReservationsByUserId(userId);
    return res.status(200).json({message:"User reservations",reservations})
  }

  updateReservationStatus=async(req: Request, res: Response, next: NextFunction)=>{
    const idParam = req.params?.id;
    const {status} = req.body;
    const userId = req.user?._id;
    if (!userId) {
      throw new AppError("Unauthorized", 401);
    }
    if (!idParam) {
      throw new AppError("Reservation id is required", 400);
    }
if (!Object.values(StatusOfReservation).includes(status)) {
  throw new AppError("Invalid status value", 400);
}
    const reservation = await this._reservation.getReservationById(idParam);
    if (!reservation) {
      throw new AppError("Reservation not found", 404);
    }
    if (reservation.userId._id.toString() !== userId.toString()) {
  throw new AppError("You are not allowed to update this reservation", 403);
}
    const updatedReservation = await this._reservation.updateReservationStatus(idParam, status);
    if(updatedReservation!.status === StatusOfReservation.returned||updatedReservation!.status === StatusOfReservation.cancelled){
      await this._reservation.deleteReservation(idParam)
      return res.status(200).json({ message: "Reservation returned and deleted" });
      }
    return res.status(200).json({message:"Reservation status updated",updatedReservation})
  }

  ReturnBook=async(req: Request, res: Response, next: NextFunction)=>{
     const idParam = req.params?.id;
    const userId = req.user?._id;
    if (!userId) {
      throw new AppError("Unauthorized", 401);
    }
    if (!idParam) {
      throw new AppError("Reservation id is required", 400);
    }
    const reservation = await this._reservation.getReservationById(idParam);
    if (!reservation) {
      throw new AppError("Reservation not found", 404);
    }
     if (reservation.userId._id.toString() !== userId.toString()) {
      throw new AppError("You are not allowed to return this book", 403);
    }
    if (reservation.status === StatusOfReservation.returned) {
      throw new AppError("Book already returned", 400);
    }
    const updatedReservation = await this._reservation.updateReservationStatus(
      idParam,
      StatusOfReservation.returned
    );
    const returnedBook = await this._bookModel.findById(reservation.bookId);
    if (!returnedBook) {
      throw new AppError("Book not found", 404);
    }
    await this._bookModel.updateOneBook(returnedBook._id, {
      copiesAvailable: returnedBook.copiesAvailable + 1
    });

     if(updatedReservation!.status === StatusOfReservation.returned||updatedReservation!.status === StatusOfReservation.cancelled){
      await this._reservation.deleteReservation(idParam)
      return res.status(200).json({ message: "Reservation returned and deleted" });
      }

    return res.status(200).json({
      message: "Reservation status updated to returned",
      reservation: updatedReservation
    });
  }

  deleteReservation=async(req: Request, res: Response, next: NextFunction)=>{
    const idParam = req.params?.id;
    if (!idParam) {
      throw new AppError("Reservation id is required", 400);
    }
    const reservation = await this._reservation.getReservationById(idParam);
    if (!reservation) {
      throw new AppError("Reservation not found", 404);
    }
    await this._reservation.deleteReservation(idParam);
    return res.status(200).json({message:"Reservation deleted successfully"})
  }
  }
  export default new ReservationService()