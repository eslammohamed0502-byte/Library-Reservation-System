import EventEmitter from "events";
import { sendEmail } from "../service/sendEmail";
import { emailTemplate } from "../service/email.temp";
export const eventEmitter=new EventEmitter();


eventEmitter.on("confirmEmail",async(data)=>{
    const {email,otp}=data
          await sendEmail({
                to:email,
                subject:"Welcome to Social Media App",
                html:emailTemplate(otp as unknown as string,"Email Confirmation")
              })
})


eventEmitter.on("resetPassword",async(data)=>{
    const {email,otp}=data
          await sendEmail({
                to:email,
                subject:"Reset Your Password",
                html:emailTemplate(otp as unknown as string,"Reset Password")
              })
})  

eventEmitter.on("changeEmail",async(data)=>{
    const {email,otp}=data
          await sendEmail({
                to:email,
                subject:"Change Your Email",
                html:emailTemplate(otp as unknown as string,"Change Email")
              })
})

eventEmitter.on("forgetPassword",async(data)=>{
    const {email,otp}=data
          await sendEmail({
                to:email,
                subject:"Forgot Your Password",
                html:emailTemplate(otp as unknown as string,"Forgot Password")
              })
})

eventEmitter.on("updateProfile",async(data)=>{
    const {email}=data
          await sendEmail({
                to:email,
                subject:"Profile Updated",
            html: `<h1>Hello</h1>
       <p>Your profile was updated at ${new Date().toLocaleString()}</p>`
                })
 })

 eventEmitter.on("unfreezeAccount",async(data)=>{
    const {email,otp}=data
          await sendEmail({
                to:email,
                subject:"Unfreeze Your Account",
                html:emailTemplate(otp as unknown as string,"Unfreeze Account")
                })
 })
 
 eventEmitter.on("deleteAccount",async(data)=>{
    const {email}=data
          await sendEmail({
                to:email,
                subject:"Account Deleted",
                html: `<h1>Hello</h1>
       <p>Your account was deleted at ${new Date().toLocaleString()}</p>`
                })
 })
