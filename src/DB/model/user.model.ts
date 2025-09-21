import mongoose, { Types } from "mongoose"

export enum GenderType {
    male="male",
    female="female"
}

export enum RoleType {
    user="user",
    admin="admin"
}
export enum UserProvider {
    local="local",
    google="google",
}



export interface IUser{
    _id:Types.ObjectId,
    fName:string,
    lName:string,
    userName?:string,
    email:string,
    password:string,
    age:number,
    phone?:string,
    address?:string,
    confirmed?:boolean,
    gender:GenderType,
    role?:RoleType,
    provider?:UserProvider,
    otp?:string,
    isFreezed?:boolean,
    isDeleted?:boolean,
    image?:string,
    otpExpires?:Date,
    pendingEmail?: string,
    changeCredentials?:Date,
    createdAt:Date,
    updatedAt:Date
}



const userSchema=new mongoose.Schema<IUser>({
    fName:{type:String,required:true,minlength:3,maxlength:30,trim:true},
    lName:{type:String,required:true,minlength:3,maxlength:15,trim:true},
    email:{type:String,required:true,unique:true,trim:true,lowercase:true,index:true},
    password:{type:String,required:function(){
        return this.provider===UserProvider.local?true:false
    }},
    age:{type:Number,required:true,min:18,max:80},
    confirmed:{type:Boolean,default:false},
    phone:{type:String},
    otp:{type:String},
      otpExpires: {
    type: Date,
    index: { expireAfterSeconds: 0 }},
    isFreezed:{type:Boolean,default:false},
    isDeleted:{type:Boolean,default:false},
    provider:{type:String,enum:UserProvider,default:UserProvider.local},
    pendingEmail: {type:String},
    changeCredentials:{type:Date},
    address:{type:String,trim:true},
    gender:{type:String,enum:GenderType,required:function(){
        return this.provider===UserProvider.local?true:false
    }},
    image:{type:String},
    role:{type:String,enum:RoleType,default:RoleType.user}
},{
    timestamps:true,
    toObject:{virtuals:true},
    toJSON:{virtuals:true}
})


userSchema.virtual("userName").set(function(value){
    const [fName,lName]=value.split(" ")
    this.set({fName,lName})
}).get(function(){
    return this.fName+" "+this.lName
})

export const userModel=mongoose.models.User||mongoose.model<IUser>("User",userSchema)