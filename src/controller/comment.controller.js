const Apiresponse = require("../utils/Apiresponse")
const Apierror = require("../utils/Apierror")
const commentModel = require("../models/comment.model")
const mongoose=require("mongoose")
const asyncHandler = require("../utils/asynchandler.utils")
const jwt = require("jsonwebtoken");

const addcomment=asyncHandler(async(req,res)=>{
const { postId } = req.params;
    if(!postId){
        throw new Apierror(400,"post id is required ")
    }
    const post=await postModel.findById(postId)
        if(!post){
             throw new Apierror(400,"post not found")
        }
    const { text } = req.body;
    if(!text ||text.trim() ===""){
        throw new Apierror(400,"comment is required")
    }
    const authorId = req.user._id;
    if(!authorId){
        throw new Apierror(400,"user not found")
    }

    try{
    const comment=await commentModel.create({
    text,
    author: authorId, // schema key : tumhara variable
    post: postId
    })
    const populatecomment=await comment.populate("author", "profilepicture username")
    return res.status(200)
    .json(new Apiresponse(200,populatecomment,"comment created Successfully"))

    }catch(error){
      throw new Apierror(401,error.message||"Error while creating a comment")
    }
})
const getpostcomments=asyncHandler(async(req,res)=>{
    const {postId}=req.params
    if(!postId){
        throw new Apierror(400,"post is is required")
    }
    const post=await postModel.findById(postId)
        if(!post){
             throw new Apierror(400,"post not found")
        }
    const comments=await commentModel.find({post:postId}).
    populate("author","username profilepicture")
    .sort({createdAt:-1})

    return res
        .status(200)
        .json(new Apiresponse(200, comments, " All Comments fetched successfully"));
})
module.exports={addcomment,getpostcomments}