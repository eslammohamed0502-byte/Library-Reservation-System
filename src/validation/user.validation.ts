 import z, { email } from "zod"
import { GenderType } from "../DB/model/user.model"

export enum LogoutFlag{
    allDevices="allDevices",
    currentDevice="currentDevice"
}

export const signInSchema={
    body:z.strictObject({
            email:z.string().email(),
            password:z.string().min(8).max(30).regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/)
        }).required()
   }

export const signUpSchema={
    body:signInSchema.body.extend({
            userName:z.string().min(3).max(30).trim(),
            password:z.string().min(8).max(30).regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/),
            cPassword:z.string(),
            age:z.number().min(18).max(80),
            address:z.string(),
            phone:z.string().regex(/^(?:\+?20|0)?1[0125][0-9]{8}$/).trim(),
            gender:z.enum([GenderType.male,GenderType.female])
        }).required().refine((data)=>data.password===data.cPassword,{error:"Password don't match",path:['cPassword']})
   }


export const logoutSchema={
    body:z.strictObject({
        flag:z.enum(LogoutFlag)
        }).required()
   }

export const updateProfileSchema={
    body:z.object({
        userName:z.string().min(3).max(30).trim().optional(),
        age:z.number().min(18).max(80).optional(),
        address:z.string().trim().optional(),
        phone:z.string().trim().optional(),
        gender:z.enum([GenderType.male,GenderType.female]).optional(),
    }).partial()
}

export const changeEmailSchema={
    body:z.strictObject({
        newEmail:z.string().email().trim(),
    }).required()
}

export const confirmEmailSchema={
    body:z.strictObject({
            email:z.string().email().trim(),
            otp:z.string().regex(/^\d{6}$/)
        }).required()
   }
export const confirmNewEmailSchema={
    body:z.strictObject({
            otp:z.string().regex(/^\d{6}$/)
        }).required()
   }

   export const forgotPasswordSchema={
    body:z.strictObject({
            email:z.string().email().trim()
        }).required()
   }

   export const resetPasswordSchema={
    body:z.strictObject({
            email:z.string().email().trim(),
            otp:z.string().regex(/^\d{6}$/),
            newPassword:z.string().min(6).max(30).regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/).trim(),
            cNewPassword:z.string().trim()
        }).required().refine((data)=>data.newPassword===data.cNewPassword,{error:"Password don't match",path:['cNewPassword']})
   }

   export const changePasswordSchema={
    body:z.strictObject({
            oldPassword:z.string().min(6).max(30).regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/).trim(),
            newPassword:z.string().min(6).max(30).regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/).trim(),
            cNewPassword:z.string().trim()
        }).required().refine((data)=>data.newPassword===data.cNewPassword,{error:"Password don't match",path:['cNewPassword']})
   }
   


   export type signUpSchemaType=z.infer<typeof signUpSchema.body>
   export type signInSchemaType=z.infer<typeof signInSchema.body>
   export type confirmEmailType=z.infer<typeof confirmEmailSchema.body>
   export type logoutSchemaType=z.infer<typeof logoutSchema.body>
   export type updateProfileType=z.infer<typeof updateProfileSchema.body>
   export type changeEmailType=z.infer<typeof changeEmailSchema.body>
   export type forgotPasswordType=z.infer<typeof forgotPasswordSchema.body>
   export type resetPasswordType=z.infer<typeof resetPasswordSchema.body>
   export type changePasswordType=z.infer<typeof changePasswordSchema.body>
export type confirmNewEmailType=z.infer<typeof confirmNewEmailSchema.body>