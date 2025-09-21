import { Model, Types } from "mongoose";
import { IReservation } from "../model/reservation.model";
import { DBRepository } from "./db.repository";


export class ReservationRepository extends DBRepository<IReservation>{
    constructor(protected readonly model:Model<IReservation>){
        super(model)
}
async createOneReservation(data:Partial<IReservation>):Promise<IReservation>{
     return await this.model.create(data)
    }
    async getAllReservations():Promise<IReservation[]>{
        return await this.model.find().populate('userId','name email').populate('bookId','title author')
    }
    async getReservationById(id: Types.ObjectId | string):Promise<IReservation | null>{
        return await this.model.findById(id).populate('userId','fName lName email').populate('bookId','title author')
    }
    async getReservationsByUserId(userId: Types.ObjectId | string):Promise<IReservation[]>{
        return await this.model.find({userId}).populate('bookId','title author')
    }
    async updateReservationStatus(id: Types.ObjectId | string, status: string):Promise<IReservation | null>{
        return await this.model.findByIdAndUpdate(id, {status}, {new: true})
    }
    async deleteReservation(id: Types.ObjectId | string):Promise<IReservation | null>{
        return await this.model.findByIdAndDelete(id)
    }
}