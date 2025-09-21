import { NextFunction, Request, Response } from "express";
import { AppError } from "../../utils/classError";
import { IUser, RoleType, userModel, UserProvider } from "../../DB/model/user.model";
import { changeEmailType, changePasswordType, confirmEmailType, confirmNewEmailType, forgotPasswordType,  LogoutFlag, logoutSchemaType, resetPasswordType, signInSchemaType, signUpSchemaType, updateProfileType } from "../../validation/user.validation";
import { UserRepository } from "../../DB/repositories/user.repository";
import { Compare, hashData } from "../../utils/hash";
import { v4 as uuidv4 } from 'uuid';
import { GenerateToken } from "../../utils/token";
import { RevokeTokenRepository } from "../../DB/repositories/revokeToken.repository";
import revokeTokenModel from "../../DB/model/revokeToken.model";
import { eventEmitter } from "../../utils/event";
import { generateOtp } from "../../service/sendEmail";
import { refreshTokenModel } from "../../DB/model/refreshToken.model";
import { RefreshTokenRepository } from "../../DB/repositories/refreshToken.repository";





class UserService {

  private _userModel = new UserRepository(userModel)
  private _revokeToken = new RevokeTokenRepository(revokeTokenModel)
  private _refreshToken = new RefreshTokenRepository(refreshTokenModel)


  constructor() {
  }

  SignUp = async (req: Request, res: Response, next: NextFunction) => {
    let { userName, email, password, cPassword, age, address, phone, gender }: signUpSchemaType = req.body
    if (await this._userModel.findOne({ email })) {
      throw new AppError("Email already exists", 400)
    }
    if (password !== cPassword) {
      throw new AppError("Passwords do not match", 400)
    }
    const otp = await generateOtp()
    const hashOtp = await hashData(String(otp))
    const hash = await hashData(password)
    const user = await this._userModel.createOneUser({ userName, email, password: hash, otp: hashOtp, age, address, phone, gender })
    eventEmitter.emit("confirmEmail", { email, otp })
    const { password: _, ...safeUser } = user.toObject()

    return res.status(201).json({ message: "successfully signed up", user: safeUser })
  }

  SignIn = async (req: Request, res: Response, next: NextFunction) => {
    const { email, password }: signInSchemaType = req.body
    const user = await this._userModel.findOne({ email })
    if (!user) {
      throw new AppError("Invalid email,password or user not provider", 400)
    }
    if (!await Compare(password, user.password)) {
      throw new AppError("Invalid email or password", 400)
    }
    const jwtid = uuidv4()
    const access_token = await GenerateToken({
      payload: { id: user._id, email: user.email },
      SIGNATURE: user.role === RoleType.user
        ? process.env.ACCESS_TOKEN_USER!
        : process.env.ACCESS_TOKEN_ADMIN!,
      options: {
        expiresIn: "1h", jwtid
      }
    });

    const refresh_token = await GenerateToken({
      payload: { id: user._id, email: user.email },
      SIGNATURE: user.role === RoleType.user
        ? process.env.REFRESH_TOKEN_USER!
        : process.env.REFRESH_TOKEN_ADMIN!,
      options: { expiresIn: "1y", jwtid }
    })
    const hashRefreshToken = await hashData(refresh_token)
    await this._refreshToken.create({
      userId: user._id,
      tokenHash: hashRefreshToken,
      jwtId: jwtid,
      expiresAt: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000)
    })
    const { password: _, ...safeUser } = user.toObject()
if (user.role === RoleType.admin) {
  res.cookie("admin_refresh_token", refresh_token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    maxAge: 365 * 24 * 60 * 60 * 1000
  });
} else {
  res.cookie("user_refresh_token", refresh_token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    maxAge: 365 * 24 * 60 * 60 * 1000
  });
}
    return res.status(200).json({ message: "successfully signed in", access_token, user: safeUser })
  }

  logout = async (req: Request, res: Response, next: NextFunction) => {
    const { flag }: logoutSchemaType = req.body
  if (flag === LogoutFlag?.allDevices) {
      await this._refreshToken.deleteMany({ userId: req.user!._id });
      await this._userModel.updateOne(
        { _id: req.user!._id },
        { changeCredentials: new Date() }
      );
     res.clearCookie("refresh_token")
      return res.status(200).json({ message: "Success logout from all devices" });
    }
    const refresh_token = req.cookies.refresh_token;
    if (!refresh_token) {
      throw new AppError("Refresh token required", 400);
    }

    const hash = await hashData(refresh_token);
    await this._refreshToken.deleteOne({
      userId: req.user!._id,
      tokenHash: hash
    });
if (req.user?.role === RoleType.admin) {
  res.clearCookie("admin_refresh_token", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict"
  });
} else {
  res.clearCookie("user_refresh_token", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict"
  });
}
await this._revokeToken.create({
  tokenId: req.decoded?.jti!,
  userId: req.user?._id!,
  expireAt: new Date(req.decoded?.exp! * 1000)
});
    return res.status(200).json({ message: "Success logout from current device" })
  }

  refreshToken = async (req: Request, res: Response, next: NextFunction) => {
  const jwtid = uuidv4()
    const access_token = await GenerateToken({
      payload: { id: req.user?._id, email: req?.user?.email },
      SIGNATURE: req?.user?.role === RoleType.user
        ? process.env.ACCESS_TOKEN_USER!
        : process.env.ACCESS_TOKEN_ADMIN!,
      options: { expiresIn: "1h", jwtid }
    });

    const refresh_token = await GenerateToken({
      payload: { id: req.user?._id, email: req?.user?.email },
      SIGNATURE: req?.user?.role === RoleType.user
        ? process.env.REFRESH_TOKEN_USER!
        : process.env.REFRESH_TOKEN_ADMIN!,
      options: { expiresIn: "1y", jwtid }
    })
    await this._revokeToken.create({
      tokenId: req.decoded?.jti!,
      userId: req.user?._id!,
      expireAt: new Date(req.decoded?.exp! * 1000)
    })
if (req.user?.role === RoleType.admin) {
  res.cookie("admin_refresh_token", refresh_token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict"
  });
} else {
  res.cookie("user_refresh_token", refresh_token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict"
  });
}
    return res.status(200).json({ message: "success", access_token, refresh_token })
  }

  getProfile = async (req: Request, res: Response, next: NextFunction) => {
    const user = await this._userModel.findOne({ _id: req.user?._id })
    if (!user) {
      throw new AppError("User Not Found", 404)
    }
    const { password: _, ...safeUser } = user.toObject()
    return res.status(200).json({ message: "success", user: safeUser })
  }

  updateProfile = async (req: Request, res: Response, next: NextFunction) => {
    const { userName, age, address, phone, gender }: updateProfileType = req.body
    const userId = req.user?._id;
    if (!userId) {
      throw new AppError("User ID not found in request", 400);
    }
    const user = await this._userModel.findOne({ _id: userId })
    if (!user) {
      throw new AppError("User Not Found", 404)
    }
    await this._userModel.updateOne({ _id: userId }, { userName, age, address, phone, gender })
    eventEmitter.emit("updateProfile", { email: user.email });
    const { password: _, ...safeUser } = user.toObject()
    return res.status(200).json({ message: "success", user: safeUser })
  }

  changeEmail = async (req: Request, res: Response, next: NextFunction) => {
    const { newEmail }: changeEmailType = req.body
    const userId = req.user?._id
    if (!userId) {
      throw new AppError("User ID not found in request", 400);
    }
    const existing = await this._userModel.findOne({ email: newEmail })
    if (existing) {
      throw new AppError("Email already exists", 400)
    }
    const otp = await generateOtp();
    const hashOtp = await hashData(String(otp));
    const updatedUser = await this._userModel.findByIdAndUpdate(userId, { pendingEmail: newEmail, otp: hashOtp, confirmed: false })
    if (!updatedUser) {
      throw new AppError("User Not Found", 404)
    }
    eventEmitter.emit("changeEmail", { email: newEmail, otp })
    const { password: _, ...safeUser } = updatedUser.toObject()
    return res.status(200).json({ message: "success", user: safeUser })
  }

  confirmEmail = async (req: Request, res: Response, next: NextFunction) => {
    const { email, otp }: confirmEmailType = req.body
    const user = await this._userModel.findOne({ email, confirmed: false })
    if (!user) {
      throw new AppError("In-valid email Or Email Already Confirmed", 404)
    }
    if (!await Compare(otp, user?.otp as unknown as string)) {
      throw new AppError("Invalid Otp", 409)
    }
    await this._userModel.findByIdAndUpdate(
      user._id,
      { $set: { email: user.email, confirmed: true, changeCredentials: new Date() }, $unset: { otp: "" }, } as any
    ); return res.status(200).json({ message: "Email confirmed successfully" })
  }

  confirmNewEmail = async (req: Request, res: Response, next: NextFunction) => {
    const { otp }: confirmNewEmailType = req.body;
    const userId = req.user?._id;

    if (!userId) throw new AppError("User not found", 400);

    const user = await this._userModel.findOne({ _id: userId, pendingEmail: { $exists: true } });
    if (!user) throw new AppError("Invalid request or Email already confirmed", 404);

    if (!user.otp || !await Compare(otp, user.otp)) {
      throw new AppError("Invalid OTP", 409);
    }
    await this._userModel.findByIdAndUpdate(user._id, {
      $set: { email: user.pendingEmail, confirmed: true, changeCredentials: new Date() },
      $unset: { pendingEmail: "", otp: "" }
    })
    return res.status(200).json({ message: "Email confirmed successfully" });
  }

  forgetPassword = async (req: Request, res: Response, next: NextFunction) => {
    const { email }: forgotPasswordType = req.body
    const user = await this._userModel.findOne({ email })
    if (!user) {
      throw new AppError("In-valid email", 404)
    }
    const otp = await generateOtp();
    const hashOtp = await hashData(String(otp));
    await this._userModel.updateOne({ email }, { otp: hashOtp, otpExpires: new Date(Date.now() + 10 * 60 * 1000) })
    eventEmitter.emit("forgetPassword", { email, otp })
    return res.status(200).json({ message: "Please check your email for the OTP to reset your password" })
  }

  resetPassword = async (req: Request, res: Response, next: NextFunction) => {
    const { email, otp, newPassword, cNewPassword }: resetPasswordType = req.body
    if (newPassword !== cNewPassword) {
      throw new AppError("Passwords do not match", 400);
    }
    const user = await this._userModel.findOne({ email, otp: { $exists: true } })
    if (!user) {
      throw new AppError("In-valid email", 404)
    }
    if (!await Compare(otp, user?.otp as unknown as string)) {
      throw new AppError("Invalid Otp", 409)
    }
    if (user.otpExpires && user.otpExpires.getTime() < Date.now()) {
      await this._userModel.updateOne({ _id: user._id }, { $unset: { otp: "", otpExpires: "" } });
      throw new AppError("OTP expired", 410);
    }
    const hash = await hashData(newPassword)
    await this._userModel.updateOne({ email }, { password: hash, changeCredentials: new Date(), $unset: { otp: "", otpExpires: "" } })
    return res.status(200).json({ message: "Password reset successfully" })
  }

  changePassword = async (req: Request, res: Response, next: NextFunction) => {
    const { oldPassword, newPassword, cNewPassword }: changePasswordType = req.body
    if (newPassword !== cNewPassword) {
      throw new AppError("Passwords do not match", 400);
    }
    const user = await this._userModel.findOne({ _id: req.user?._id })
    if (!user) {
      throw new AppError("In-valid user", 404)
    }
    if (!await Compare(oldPassword, user.password)) {
      throw new AppError("Invalid old password", 400)
    }
    const hash = await hashData(newPassword)
    await this._userModel.updateOne({ _id: req.user?._id }, { password: hash, changeCredentials: new Date() })
    return res.status(200).json({ message: "Password changed successfully" })
  }

  freezeAccount = async (req: Request, res: Response, next: NextFunction) => {
    const userId = req.user?._id;
    if (!userId) {
      throw new AppError("User ID not found in request", 400);
    }
    await this._userModel.findByIdAndUpdate(userId, { $set: { isFreezed: true } })
    return res.status(200).json({ message: "Account frozen successfully" })
  }

  RequsetunfreezeAccount = async (req: Request, res: Response, next: NextFunction) => {
    const userId = req.user?._id;
    if (!userId) {
      throw new AppError("User ID not found in request", 400);
    }
    const user = await this._userModel.findOne({ _id: userId })
    if (!user) {
      throw new AppError("User not found", 404);
    }
    if (!user.isFreezed) {
      throw new AppError("Account is not frozen", 400);
    }

    const otp = await generateOtp();
    const hashOtp = await hashData(String(otp));
    await this._userModel.updateOne({ _id: userId }, { $set: { otp: hashOtp, otpExpires: new Date(Date.now() + 10 * 60 * 1000) } })
    eventEmitter.emit("unfreezeAccount", { email: user.email, otp });
    return res.status(200).json({ message: "Please check your email for the OTP to unfreeze your account" })
  }

  unfreezeAccount = async (req: Request, res: Response, next: NextFunction) => {
    const userId = req.user?._id;
    const { otp } = req.body
    if (!userId) {
      throw new AppError("User ID not found in request", 400);
    }
    const user = await this._userModel.findOne({ _id: userId, otp: { $exists: true } })
    if (!user) {
      throw new AppError("User not found", 404);
    }
    if (user.otpExpires && user.otpExpires.getTime()< Date.now()) {
      await this._userModel.updateOne({ _id: userId }, { $unset: { otp: "", otpExpires: "" } });
      throw new AppError("OTP expired", 410);
    }
    if (!await Compare(otp, user.otp as unknown as string)) {
      throw new AppError("Invalid OTP", 409);
    }
    await this._userModel.findByIdAndUpdate(userId, { $set: { isFreezed: false }, $unset: { otp: "", otpExpires: "" } })
    return res.status(200).json({ message: "Account unfrozen successfully" })
  }

  deleteAccount = async (req: Request, res: Response, next: NextFunction) => {
    const userId = req.user?._id;
    if (!userId) {
      throw new AppError("User ID not found in request", 400);
    }
    const user = await this._userModel.findOne({ _id: userId })
    if (!user) {
      throw new AppError("User not found", 404);
    }
    if (user.isDeleted) {
      throw new AppError("Account is already deleted", 400);
    }
    eventEmitter.emit("deleteAccount", { email: user.email });
    await this._userModel.findByIdAndUpdate(userId, { $set: { isDeleted: true } })
    return res.status(200).json({ message: "Account deleted successfully" })
  }

  undeleteAccount = async (req: Request, res: Response, next: NextFunction) => {
    const userId = req.user?._id;
    if (!userId) {
      throw new AppError("User ID not found in request", 400);
    }
    await this._userModel.findByIdAndUpdate(userId, { $set: { isDeleted: false } })
    return res.status(200).json({ message: "Account undeleted successfully" })
  }

  hardDeleteAccount = async (req: Request, res: Response, next: NextFunction) => {
    const userId = req.params.id;
    if (!userId) {
      throw new AppError("User ID not found in request", 400);
    }
    const deletedUser = await this._userModel.findByIdAndDelete(userId);
    if (!deletedUser) {
      throw new AppError("User not found", 404);
    }
    return res.status(200).json({ message: "Account deleted successfully" })
  }

  getAllUsers = async (req: Request, res: Response, next: NextFunction) => {
    const users = await this._userModel.findAll({})
    return res.status(200).json({ message: "success", users })
}

}



export default new UserService()