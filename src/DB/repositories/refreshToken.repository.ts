
import { IRefreshToken } from "../model/refreshToken.model";
import { DBRepository } from "./db.repository";
import { AppError } from "../../utils/classError";
import { Model } from "mongoose";


export class RefreshTokenRepository extends DBRepository<IRefreshToken>{
    constructor(protected readonly model:Model<IRefreshToken>){
        super(model)
}

}