
const postModel = require("../models/post.model")
const asyncHandler = require("../utils/asynchandler.utils")
const uploadoncloudinary = require("../utils/cloudinary")
const Apiresponse = require("../utils/Apiresponse")
const Apierror = require("../utils/Apierror")
const mongoose=require("mongoose")
const followModel = require("../models/follow.model")

const createpost=asyncHandler(async(req,res)=>{
    const {caption}=req.body
    if(!caption){
        throw new Apierror(400,"Caption is required for creating post")
    }
    const postImage=req.file?.path
    if(!postImage){
        throw new Apierror(400,"postImage is required for creating post")       
    }
   try{
     const uploadpostImage=await uploadoncloudinary(postImage)
        if(!uploadpostImage?.secure_url){
            throw new Apierror(400,"postImage url is required")
    }
    const post=await postModel.create(
           {
            postImage:uploadpostImage.secure_url,
            caption,
            author:req.user._id,
           
           }
    )
    return res.status(201)
    .json(new Apiresponse(201,post,"post created Successfully"))

   }catch(error){
    throw new Apierror(401,error.message||"Error while creating a post")
   }

})
const deletepost=asyncHandler(async(req,res)=>{
    const {postId}=req.params
    if(!postId){
         throw new Apierror(400,"post id is required")
    }
        const post=await postModel.findById(postId)
        if(!post){
             throw new Apierror(400,"post not found")
        }
        if(post.author._id.toString() !==req.user._id.toString()){
            throw new Apierror(400,"You are not authorised to delete post")
        }
    const deletepost=await postModel.findByIdAndDelete(postId)
    const deletecomment=await commentModel.deleteMany({post:postId})
   
    return res
        .status(200)
        .json(new Apiresponse(200,{postId}," post deleted successfully"));

})
const getuserposts=asyncHandler(async(req,res)=>{
    const authorId=req.user._id
    if(!authorId){
        throw new Apierror(400,"author  Id not found")
    }
    const posts=await postModel.find({author:authorId}).
    populate("author","username profilepicture fullname")
    .sort({createdAt:-1})

    return res
        .status(200)
        .json(new Apiresponse(200,posts, " All posts fetched successfully"));
})
const togglelikes=asyncHandler(async(req,res)=>{
    const {postId}=req.params
    if(!postId){
        throw new Apierror(400,"Post id is required")
    }

    const post = await postModel.findById(postId);
    if(!post){
         throw new Apierror(400,"Post not found")
    }

    const userId=req.user._id
    if(!userId){
        throw new Apierror(400,"Unauthorised access to like ")
    }
    let updatedpost
    const existinglike = post.likes.includes(userId);
    if (!existinglike) {
        updatedpost = await postModel.findByIdAndUpdate(
            postId,
            { $addToSet: { likes: userId } },
            { new: true } 
        )
    }else{
        updatedpost=await postModel.findByIdAndUpdate(
            postId,{
                $pull:{
                    likes:userId
                }
            },{
                new:true
            }
        )
    }

    return res.status(200)
    .json(new Apiresponse(200,{
        Totallikes: updatedpost.likes?.length || 0,
        isliked:!existinglike,
        username:req.user.username,
        profilepicture:req.user.profilepicture,
        
    },
existinglike? "post unliked successfully":"post liked successfully")
)

})


const homefeed=asyncHandler(async(req,res)=>{

    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 2) || 2;
    const skip = (page - 1) * limit;

    const following=await followModel.find({follower:req.user._id}).select("following")
    const followingId=following.map((id=>id.following))
    const feeduserId=[...followingId,req.user._id]


    const posts=await postModel.find(
        {
            author:{
                $in:followingId
            }
        }
    ).populate("author","username,profilepicture,fullname")
    .sort({createdAt:-1})
    .skip(skip)
    .limit(limit)
    .lean();
    
    const totalposts=await postModel.countDocuments(
        {
            author:{
                $in:feeduserId
            }
        }
    )
    const totalpages=Math.ceil(totalposts/limit)

    return res.status(200)
    .json(new Apiresponse(200,{
        posts,
        pagination:{
            currentpage:page,
            totalpages,
            totalposts,
            hasNextpage:page<totalpages,
            hasPrepage:page>1

        }
    },"Home page fetched successfully"
))

    

})
module.exports={createpost,deletepost,getuserposts,togglelikes,homefeed}
