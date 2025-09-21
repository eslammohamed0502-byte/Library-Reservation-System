import { HydratedDocument, Model, Types, UpdateQuery } from "mongoose";
import { IUser } from "../model/user.model";
import { DBRepository } from "./db.repository";
import { AppError } from "../../utils/classError";


export class UserRepository extends DBRepository<IUser>{
    constructor(protected readonly model:Model<IUser>){
        super(model)
}
    async createOneUser(data:Partial<IUser>):Promise<HydratedDocument<IUser>>{
     const user:HydratedDocument<IUser>=await this.model.create(data)
     if(!user){throw new AppError("Failed to create user",400)
    }
        return user
    }
async findByIdAndUpdate(
    id: Types.ObjectId | string,
    data: UpdateQuery<IUser>
): Promise<HydratedDocument<IUser>> {
    const user = await this.model.findByIdAndUpdate(id, data, { new: true });
    if (!user) {
        throw new AppError("User not found", 404);
    }
    return user;
}
async findById(id: Types.ObjectId | string): Promise<HydratedDocument<IUser>> {
    const user = await this.model.findById(id);
    if (!user) {
        throw new AppError("User not found", 404);
    }
    return user
}
async findByIdAndDelete(id: Types.ObjectId | string): Promise<HydratedDocument<IUser>> {
    const user = await this.model.findByIdAndDelete(id);
    if (!user) {
        throw new AppError("User not found", 404);
    }
    return user
}
}
