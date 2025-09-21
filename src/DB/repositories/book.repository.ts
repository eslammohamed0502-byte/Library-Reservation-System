import { HydratedDocument, Model, Types } from "mongoose";
import { IBook } from "../model/book.model";
import { DBRepository } from "./db.repository";
import { AppError } from "../../utils/classError";


export class BookRepository extends DBRepository<IBook>{
    constructor(protected readonly model:Model<IBook>){
        super(model)
}
async createOneBook(data:Partial<IBook>):Promise<HydratedDocument<IBook>>{
    return this.model.create(data)
    }
    async createManyBooks(data:Partial<IBook>[]):Promise<HydratedDocument<IBook>[]>{
        return this.model.insertMany(data,{ordered:false})
    }
async updateOneBook(
  id: Types.ObjectId|string,
  update: Partial<IBook>
): Promise<HydratedDocument<IBook>> {
  const updatedBook = await this.model.findByIdAndUpdate(id, update, { new: true });
  if (!updatedBook) {
    throw new AppError("Book not found", 404);
  }
  return updatedBook;
}

    
   async findById(id: Types.ObjectId | string): Promise<HydratedDocument<IBook>> {
       const book = await this.model.findById(id);
       if (!book) {
           throw new AppError("Book not found", 404);
       }
       return book
   }
   async findByIdAndDelete(id: Types.ObjectId | string): Promise<HydratedDocument<IBook>> {
       const deletedBook = await this.model.findByIdAndDelete(id)
        if (!deletedBook) {
            throw new AppError("Book not found", 404);
        }
       return deletedBook;
   }
async findAll(filter: Record<string, any> = {}): Promise<HydratedDocument<IBook>[]> {
  return await this.model.find(filter);
}

async findSortedBooks(
  filter: Record<string, any> = {},
  sortBy: string,
  order: 1 | -1,
  skip: number,
  limit: number
): Promise<{ books: HydratedDocument<IBook>[], total: number }> {
  const [books, total] = await Promise.all([
    this.model.find(filter, null, { sort: { [sortBy]: order }, skip, limit }),
    this.model.countDocuments(filter)
  ]);
  return { books, total };
}
async findByIdAndUpdate(id: Types.ObjectId | string, update: Partial<IBook>): Promise<HydratedDocument<IBook>> {
  const updatedBook = await this.model.findByIdAndUpdate(id, update, { new: true });
  if (!updatedBook) {
    throw new AppError("Book not found", 404);
  }
  return updatedBook;
}
}