import { NextFunction, Request, Response } from "express";
import { bookModel } from "../../DB/model/book.model";
import { userModel } from "../../DB/model/user.model";
import { BookRepository } from "../../DB/repositories/book.repository";
import { UserRepository } from "../../DB/repositories/user.repository";
import { AppError } from "../../utils/classError";
import { AddOneBookType, UpdateBookImageType } from "../../validation/book.validation";


class BookService {

  private _userModel = new UserRepository(userModel)
  private _bookModel = new BookRepository(bookModel)
  constructor() {
  }
  addOneBook = async (req: Request, res: Response, next: NextFunction) => {
    const { title, author, genre, publishedYear, ISBN, publisher, copiesTotal }: AddOneBookType = req.body;

    const user = await this._userModel.findById(req.user?._id!);
    if (!user) {
      throw new AppError("User not found", 404);
    }
    const newBook = await this._bookModel.createOneBook({
      userId: req.user?._id!,
      title, author, genre, publishedYear, ISBN, publisher, copiesTotal, coverImageUrl: req.body.coverImageUrl,
      copiesAvailable: copiesTotal,
      available: true
    })
    return res.status(201).json({ message: "Book added successfully", book: newBook });
  }
  addManyBooks = async (req: Request, res: Response, next: NextFunction) => {
    const books: AddOneBookType[] = req.body;

    const user = await this._userModel.findById(req.user?._id!);
    if (!user) {
      throw new AppError("User not found", 404);
    }
    const booksWithUserId = books.map(book => ({
      userId: req.user?._id!,
      ...book,
      copiesAvailable: book.copiesTotal,
      available: true
    }));
    const newBooks = await this._bookModel.createManyBooks(booksWithUserId);
    return res.status(201).json({ message: "Books added successfully", books: newBooks });
  }
  updateOneBook = async (req: Request, res: Response, next: NextFunction) => {
    const idParam = req.params?.id;
    if (!idParam) {
      throw new AppError("Book id is required", 400);
    }
    const updates= req.body;
    const user = await this._userModel.findById(req.user?._id!);
    if (!user) {
      throw new AppError("User not found", 404);
    }
    const book = await this._bookModel.findById(idParam);
    if (!book) {
      throw new AppError("Book not found", 404);
    }
    const updatedBook = await this._bookModel.updateOneBook(idParam, updates);
    return res.status(200).json({ message: "Book updated successfully", book: updatedBook });
  }
  getBookById = async (req: Request, res: Response, next: NextFunction) => {
    const idParam = req.params?.id;
    if (!idParam) {
      throw new AppError("Book id is required", 400);
    }
    const book = await this._bookModel.findById(idParam);
    if (book.isDeleted) {
      throw new AppError("Book not found", 404);
    }
    return res.status(200).json({ message: "Book fetched successfully", book });
  }

  getAllBooks = async (req: Request, res: Response, next: NextFunction) => {
    const books = await this._bookModel.findAll({ isDeleted: false });
    return res.status(200).json({ message: "Books fetched successfully", books: books });
  }

  getAllDeletedBooks = async (req: Request, res: Response, next: NextFunction) => {
    const allBooks = await this._bookModel.findAll({ isDeleted: true });
    return res.status(200).json({ message: "Deleted Books fetched successfully", books: allBooks });
  }

  getSortedBooks = async (req: Request, res: Response, next: NextFunction) => {
    const sortBy = req.query.sortBy as string;
    const order = req.query.order === 'desc' ? -1 : 1;

    const validSortFields = ['title', 'author', 'publishedYear', 'genre', 'publisher'];
    if (!validSortFields.includes(sortBy)) {
      throw new AppError(
        `Invalid sort field. Valid fields are: ${validSortFields.join(', ')}`,
        400
      );
    }

    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 10;
    const skip = (page - 1) * limit;


    const search = (req.query.search as string) || ''; // 
    const genre = (req.query.genre as string) || '';

    const filter: Record<string, any> = { isDeleted: false };

    if (search) {
      filter.title = { $regex: search, $options: 'i' };
    }

    if (genre) {
      filter.genre = genre;
    }

    const { books, total } = await this._bookModel.findSortedBooks(
      filter,
      sortBy,
      order,
      skip,
      limit
    );

    const totalPages = Math.ceil(total / limit);

    return res.status(200).json({
      message: 'Books fetched successfully',
      page,
      limit,
      total,
      totalPages,
      books
    });
  };

  softDeleteBook = async (req: Request, res: Response, next: NextFunction) => {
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
    if (book.isDeleted) {
      throw new AppError("Book already deleted", 400);
    }
    const deletedBook = await this._bookModel.updateOneBook(idParam, { isDeleted: true });
    return res.status(200).json({ message: "Book deleted successfully", book: deletedBook });
  }
  restoreBook = async (req: Request, res: Response, next: NextFunction) => {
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
    if (!book.isDeleted) {
      throw new AppError("Book is not deleted", 400);
    }
    const restoredBook = await this._bookModel.updateOneBook(idParam, { isDeleted: false });
    return res.status(200).json({ message: "Book restored successfully", book: restoredBook });
  }
  hardDeleteBook = async (req: Request, res: Response, next: NextFunction) => {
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
    await this._bookModel.findByIdAndDelete(idParam);
    return res.status(200).json({ message: "Book deleted successfully" });
  }
updateBookImage = async (req: Request, res: Response, next: NextFunction) => {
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
     const { coverImageUrl }:UpdateBookImageType = req.body;
    if (!coverImageUrl) {
      throw new AppError("coverImageUrl is required", 400);
    }
    const updatedBook = await this._bookModel.updateOneBook(idParam, { coverImageUrl});
    return res.status(200).json({ message: "Book image updated successfully", book: updatedBook });
  }

}

export default new BookService()