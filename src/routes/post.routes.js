const express=require("express")
const {createpost,deletepost,getuserposts,togglelikes,homefeed} = require("../controller/post.controller");
const upload=require("../Middleware/multer.middleware")
const jwtverify=require("../Middleware/auth.middleware")

const postrouter=express.Router()

postrouter.post("/create-post",jwtverify,upload.single("postImage"),createpost)
postrouter.post("/:postId/delete-post",jwtverify,deletepost)
postrouter.post("/getuserposts", jwtverify,getuserposts );
postrouter.post("/:postId/togglelikes", jwtverify, togglelikes);
postrouter.post("/homefeed", jwtverify,homefeed);


module.exports=postrouter