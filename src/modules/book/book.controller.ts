import Router from "express";
import { authentication } from "../../middlewares/Authentication";
import * as BV from "../../validation/book.validation";
import { Validtion } from "../../middlewares/validation";
import BS from "./book.service";
import { RoleType } from "../../DB/model/user.model";
import { authorization } from "../../middlewares/Role Authorization";

const bookRouter = Router();

bookRouter.post("/add-book", authentication(), authorization([RoleType.admin]), Validtion(BV.addOneBookSchema), BS.addOneBook);
bookRouter.post("/add-many-books", authentication(), authorization([RoleType.admin]), Validtion(BV.addManyBooksSchema), BS.addManyBooks);
bookRouter.put("/update-book/:id", authentication(), authorization([RoleType.admin]), Validtion(BV.updateOneBookSchema), BS.updateOneBook);
bookRouter.put("/update-book-image/:id", authentication(), authorization([RoleType.admin]), Validtion(BV.updateBookImageSchema), BS.updateBookImage);
bookRouter.get("/book/:id", authentication(), BS.getBookById);
bookRouter.get("/all-books", authentication(), BS.getAllBooks);
bookRouter.get("/deleted-books", authentication(), authorization([RoleType.admin]), BS.getAllDeletedBooks);
bookRouter.get("/sorted-books", authentication(), BS.getSortedBooks);
bookRouter.put("/soft-delete/:id", authentication(), authorization([RoleType.admin]), BS.softDeleteBook);
bookRouter.put("/restore-book/:id", authentication(), authorization([RoleType.admin]), BS.restoreBook);
bookRouter.delete("/hard-delete/:id", authentication(), authorization([RoleType.admin]), BS.hardDeleteBook);





export default bookRouter;