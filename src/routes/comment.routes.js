const express=require("express")
const {addcomment,getpostcomments}=require("../controller/comment.controller")
const jwtverify=require("../Middleware/auth.middleware")


const commentrouter=express.Router()
commentrouter.post("/:postId/comment", jwtverify, addcomment);
commentrouter.post("/:postId/getusercomments", jwtverify, getpostcomments);

module.exports=commentrouter