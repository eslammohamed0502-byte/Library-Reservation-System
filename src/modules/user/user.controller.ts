import { Router } from "express";
import  US from "./user.service";
import { Validtion } from "../../middlewares/validation";
import * as UV from "../../validation/user.validation";
import { authentication } from "../../middlewares/Authentication";
import { requireConfirmedEmail, TokenType } from "../../utils/token";
import { changePasswordLimiter, forgetPasswordLimiter, LoginLimiter, otpLimiter, resetPasswordLimiter, signUpLimiter } from "../../utils/limiter";
import { RoleType } from "../../DB/model/user.model";
import { authorization } from "../../middlewares/Role Authorization";

const userRouter = Router();


// Auth Routes
userRouter.post("/signup", signUpLimiter, Validtion(UV.signUpSchema), US.SignUp);
userRouter.post("/signin", LoginLimiter, Validtion(UV.signInSchema), US.SignIn);
userRouter.post("/logout", authentication(), Validtion(UV.logoutSchema), US.logout);
userRouter.get("/refresh-token", authentication(TokenType.refreshToken), US.refreshToken);

// Profile
userRouter.get("/profile", authentication(), US.getProfile);
userRouter.patch("/update-profile", authentication(), Validtion(UV.updateProfileSchema), US.updateProfile);

// Email
userRouter.patch("/change-email", authentication(),requireConfirmedEmail(["/change-email","/confirm-new-email"]), Validtion(UV.changeEmailSchema), US.changeEmail);
userRouter.patch("/confirm-email", otpLimiter, Validtion(UV.confirmEmailSchema), US.confirmEmail);
userRouter.patch("/confirm-new-email", authentication(),requireConfirmedEmail(["/change-email","/confirm-new-email"]), otpLimiter, Validtion(UV.confirmNewEmailSchema), US.confirmNewEmail);

// Password
userRouter.post("/forgot-password", forgetPasswordLimiter, Validtion(UV.forgotPasswordSchema), US.forgetPassword);
userRouter.post("/reset-password", resetPasswordLimiter, Validtion(UV.resetPasswordSchema), US.resetPassword);
userRouter.patch("/change-password", authentication(), changePasswordLimiter, Validtion(UV.changePasswordSchema), US.changePassword);

// Others
userRouter.patch("/request-unfreeze", authentication(), US.RequsetunfreezeAccount);
userRouter.patch("/freeze", authentication(), US.freezeAccount);
userRouter.patch("/unfreeze", authentication(), US.unfreezeAccount);
userRouter.patch("/delete-account", authentication(), US.deleteAccount);
userRouter.patch("/undelete-account", authentication(), US.undeleteAccount);
userRouter.delete("/:id", authentication(), authorization([RoleType.admin]), US.hardDeleteAccount);
userRouter.get("/", authentication(TokenType.accessToken), authorization([RoleType.admin]), US.getAllUsers);








export default userRouter;