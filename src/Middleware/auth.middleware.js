const userModel = require("../models/user.model");
const Apierror = require("../utils/Apierror");
const asyncHandler = require("../utils/asynchandler.utils");
const jwt=require("jsonwebtoken")

const jwtverify=asyncHandler(async(req,res ,next)=>{
    const Token=req.cookies?.refreshtoken || req.header("Authorization")?.replace("Bearer ","")
    console.log(req.cookies);
    console.log(req.headers.authorization);
    if(!Token){
        throw new Apierror(401,"Refresh Token is required")
    }
   let decoded;

    try {
        decoded = jwt.verify(Token, process.env.JWT_SECRET);
        console.log(decoded)
    } catch (error) {
        throw new Apierror(401, "Invalid or expired token");
    }
    const user=await userModel.findById(decoded._id).select("-password -refreshToken");
    if(!user){
         throw new Apierror(400,"User not exist")
    }
   
    req.user=user
    next()
})
module.exports=jwtverify