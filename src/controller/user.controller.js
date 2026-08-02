const userModel = require("../models/user.model")
const Apierror = require("../utils/Apierror");
const Apiresponse = require("../utils/Apiresponse");
const asyncHandler = require("../utils/asynchandler.utils");
const uploadoncloudinary = require("../utils/cloudinary")
const jwt = require("jsonwebtoken");
const mongoose = require("mongoose");
const followModel = require("../models/follow.model")

const registeruser=asyncHandler(async(req,res)=>{
    const {username,email,fullname,password}= req.body

    if(
        [username,email,fullname,password].some(fields=>!fields ||fields?.trim()==="")
    ){
        throw new Apierror(400,"All fields are required")
    }
    const isuserexist=await userModel.findOne({
        $or:[{username},{email}]
    })
    if(isuserexist){
         throw new Apierror(400,"User already exist")
     }
    const profilepicpath=req.file?.path
        
    if(!profilepicpath){
          throw new Apierror(400,"Profile picture required")
    }
    
    const profilepic=await uploadoncloudinary(profilepicpath)
     if(!profilepic){
          throw new Apierror(400,"Profile picture url required")
    }


    const user=await userModel.create({
        username,
        email,
        fullname,
        password,
        profilepicture:profilepic.url
    })

    const createdUser = await userModel
    .findById(user._id)
    .select("-password -refreshtoken");
    
    return res.status(201)
    .json(new Apiresponse(201,
        {
            user:createdUser
        },
        "User registed successfully"))

})
const loginuser=asyncHandler(async(req,res)=>{
    const {username,email,password}=req.body
   if ((!username && !email) || !password){
        throw new Apierror(400,"username and password is required")
    }
    const user=await userModel.findOne({
        $or:[{username},{email}]
    })
    if(!user){
          throw new Apierror(400,"User not exist")
    }

    const ispasswordvalid=await user.ispasswordcorrect(password)

    if(!ispasswordvalid){
          throw new Apierror(400,"username or password is not valid")  
    }
    const accesstoken=await user.generateAccessToken()
    const refreshtoken=await user.generateRefreshToken()


    user.refreshtoken = refreshtoken;
    await user.save({ validateBeforeSave: false });
    

   const loggedinuser= await userModel.findById(user._id).select("-password -refreshtoken");
    const option={
    httpOnly:true,
    secure:false
}

   return res
    .status(200)
    .cookie("accesstoken",accesstoken,option)
    .cookie("refreshtoken",refreshtoken,option)
    .json(new Apiresponse(200,{
        user: loggedinuser,refreshtoken,accesstoken
    },"User logged In successfully"
   
   ))
})
const logoutuser=asyncHandler(async(req,res)=>{
     await userModel.findByIdAndUpdate(
        req.user._id,
        {
            $unset:{
                refreshtoken:1
            }
        },{
            new:true
        }
    )
    const option={
        httpOnly:true,
        secure:false
    }
    return res.
    status(200)
    .clearCookie("accesstoken", option)
    .clearCookie("refreshtoken", option)
    .json(new Apiresponse(200,{},"User logged out successfully"))
})
const refreshaccesstoken=asyncHandler(async(req,res)=>{
    const incomingrefreshtoken=req.cookies?.refreshtoken ||req.body.refreshtoken;
    if(!incomingrefreshtoken){
        throw new Apierror(401,"refresh token required")
    }
    try{
        const decoded=await jwt.verify(incomingrefreshtoken,process.env.JWT_SECRET)
        const user=await userModel.findById(decoded._id)
        if(!user){
               throw new Apierror(401,"User not present")
        }
        if(incomingrefreshtoken !== user.refreshtoken){
             throw new Apierror(401,"Unauthorised access")
        }
        const accesstoken=await user.generateAccessToken()
        const Newrefreshtoken=await user.generateRefreshToken()

        
        user.refreshtoken=Newrefreshtoken
      
        await user.save({validateBeforeSave: false});

          const option={
            httpOnly:true,
            secure:false
        }
        return res.status(200)
         .cookie("accesstoken",accesstoken,option)
        .cookie("refreshtoken",Newrefreshtoken,option)
        .json(new Apiresponse(
            200,
            {
                accesstoken,
                refreshtoken:Newrefreshtoken
            },
            "Access token refresh successfully"
        ))
    }
    catch(error){
        throw new Apierror(401,error?.message || "Invalid request")
    }
    
})
const updatepassword=asyncHandler(async(req,res)=>{
    const {oldpassword,newpassword,confirmpassword}=req.body
    if(
        [oldpassword,newpassword,confirmpassword].some(fields=>!fields||fields?.trim()==="")
    ){
        throw new Apierror(400,"All passwords are required")
    }
    const user=await userModel.findById(req.user._id)
    const iscorrectoldpassword= await user.ispasswordcorrect(oldpassword)
    if(!iscorrectoldpassword){
          throw new Apierror(400,"Invalid old password") 
    }
    if(newpassword !==confirmpassword ){
         throw new Apierror(400,"newpassword and confirmpassword is mismatched") 
    }
  
    user.password=newpassword
    await user.save({validateBeforeSave:false})

       return res.status(200)
       .json(new Apiresponse(200,"Password updated successfully"))

})
const Changeprofilepicture=asyncHandler(async(req,res)=>{

    const imagepath=req.file?.path
    if(!imagepath){
        throw new Apierror(400,"image is required")
    }
   
    const uploadimage=await uploadoncloudinary(imagepath)
    if(!uploadimage||!uploadimage.secure_url){
        throw new Apierror(400,"image url is required")
    }
    const user=await userModel.findByIdAndUpdate(req.user?._id,{
        $set:{
            profilepicture:uploadimage.secure_url
        },
    },{
            new:true
        }
)
    if(!user){
         throw new Apierror(400,"user not found")
    }
     return res.status(200)
    .json(new Apiresponse(200,
        {
            user
        },
        "Profilepicture updated successfully"))
})
const getcurrentuser=asyncHandler(async(req,res)=>{
    const user=req.user
    return res.status(200).json(
        new Apiresponse(200,user,"User fetched successfully")
    )
})
const getuserprofile=asyncHandler(async(req,res)=>{
    const {username}=req.params
    if(!username){
        throw new Apierror(400,"username is required")
    }

    const profile=await userModel.aggregate([
        {
            $match:{
                username:username
            }
        },{
            $lookup:{
                from:"follows",
                localField:"_id",
                foreignField:"following",
                as:"followedby" 
            }
        },{
             $lookup:{
                from:"follows",
                localField:"_id",
                foreignField:"follower",
                as:"followedto"  
            }
            },{
             $lookup:{
                from:"posts",
                localField:"_id",
                foreignField:"author",
                as:"Allposts",
                pipeline:[
                    {
                        $sort:{createdAt:-1}
                    }
                ]  
                }
            },
        {
            $addFields:{
                followersCount:{$size: "$followedby"},
                followingCount:{$size: "$followedto"},
                postscount:{$size:"$Allposts"},
                isfollowed:{
                    $cond:{
                        if:{$in:[new mongoose.Types.ObjectId(req.user._id),"$followedby.follower"]},
                        then:true,
                        else:false
                    }
                }
            }
        },{
            $project:{
                username: 1,
                fullname: 1,
                profilepicture: 1,
                followersCount: 1,
                followingCount: 1,
                isfollowed: 1,
                 Allposts:1,
                createdAt: 1,
               
            }
        }
])
 if(!profile?.length){
         throw new Apierror(400,"user not found")
    }

    return res.status(200).json(new Apiresponse(200,profile,"Get profile successfully"))
})
const followuser=asyncHandler(async(req,res)=>{
    const {targetuserId}=req.params
    if(!targetuserId){
        throw new Apierror(400,"targetuser is required")
    }
    
    const isuserexist=await userModel.findById(targetuserId)
    if(!isuserexist){
        throw new Apierror(400,"targetuser is not exist")
    }
    const user=req.user
    if(user._id.toString() ===targetuserId){
         throw new Apierror(400,"cannot follow yourself")
    }
     const isfollowed=await followModel.findOne({
        follower:user._id,
        following:targetuserId
     })
     if(isfollowed){
        await followModel.findByIdAndDelete(isfollowed._id)
        return res.status(200).json(new Apiresponse(200,'unfollow successfully'))
     }
     const follow=await followModel.create({
          follower:user._id,
        following:targetuserId
     })
     return res.status(200)
     .json(new Apiresponse(200,"followed successfully"))
    
})
module.exports = {
  registeruser,
  loginuser,
  logoutuser,
  refreshaccesstoken,
  updatepassword,
  Changeprofilepicture,
  getcurrentuser,
  getuserprofile,
  followuser

};