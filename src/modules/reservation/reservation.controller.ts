import { Router } from "express";
import { authentication } from "../../middlewares/Authentication";
import { RoleType } from "../../DB/model/user.model";
import { authorization } from "../../middlewares/Role Authorization";
import RS from "./reservation.service";
const reservationRouter=Router()


reservationRouter.get("/get-all-reservations",authentication(),authorization([RoleType.admin]),RS.getAllReservations)
reservationRouter.get("/get-by-id-reservation/:id",authentication(),authorization([RoleType.admin]),RS.getReservationById)
reservationRouter.get("/my-reservations",authentication(),RS.getReservationsByUserId)
reservationRouter.patch("/return-book/:id",authentication(),RS.ReturnBook)
reservationRouter.post("/reserve/:id",authentication(),RS.createReservation)
reservationRouter.patch("/update-reservation/:id",authentication(),RS.updateReservationStatus)
reservationRouter.delete("/delete-reservation/:id",authentication(),authorization([RoleType.admin]),RS.deleteReservation)





export default reservationRouter