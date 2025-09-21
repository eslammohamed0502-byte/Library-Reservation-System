import {rateLimit} from "express-rate-limit"


export const limiter=rateLimit({
    windowMs:1*60*1000,
    limit:5,
    message:{
        error:"try again later......"
    },
    statusCode:429,
    legacyHeaders:false
})

export const otpLimiter=rateLimit({
    windowMs:10*60*1000,
    limit:3,
    message:{
        error:"try again later......"
    },
    statusCode:429,
    legacyHeaders:false
})

export const LoginLimiter=rateLimit({
    windowMs:15*60*1000,
    limit:5,
    message:{
        error:"try again later......"
    },
    statusCode:429,
    legacyHeaders:false
})

export const signUpLimiter=rateLimit({
    windowMs:60*60*1000,
    limit:3,
    message:{
        error:"try again later......"
    },
    statusCode:429,
    legacyHeaders:false
})

export const resetPasswordLimiter=rateLimit({
    windowMs:15*60*1000,
    limit:3,
    message:{
        error:"try again later......"
    },  
    statusCode:429,
    legacyHeaders:false
})

export const forgetPasswordLimiter=rateLimit({
  windowMs: 60 * 60 * 1000, 
  max: 5,
    message: { error: "Too many password reset requests. Try again later." },
    statusCode: 429,
    legacyHeaders: false
});

export const changePasswordLimiter=rateLimit({
  windowMs: 15 * 60 * 1000, 
  max: 5,
    message: { error: "Too many password change attempts. Try again later." },
    statusCode: 429,
    legacyHeaders: false
});

export const uploadLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, 
  max: 5, 
  message: { error: "Too many uploads. Try again later." },
  statusCode: 429,
  standardHeaders: true,
  legacyHeaders: false
});

export const downloadLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, 
  max: 20,
  message: { error: "Too many downloads. Try again later." },
  statusCode: 429,
  standardHeaders: true,
  legacyHeaders: false
});
