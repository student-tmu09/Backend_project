const express=require("express")
const { registeruser, loginuser ,logoutuser,getcurrentuser
    ,refreshaccesstoken,updatepassword,Changeprofilepicture,
    getuserprofile, followuser
} = require("../controller/user.controller");
const upload=require("../Middleware/multer.middleware")
const jwtverify=require("../Middleware/auth.middleware")

const userrouter=express.Router()

userrouter.post("/register",upload.single("profilepicture"),registeruser)
userrouter.post("/login",loginuser)
userrouter.post("/logout",jwtverify,logoutuser)
userrouter.get("/getuser",jwtverify,getcurrentuser)
userrouter.post("/refresh-token",refreshaccesstoken);
userrouter.post("/update-password", jwtverify, updatepassword);
userrouter.post("/update-profilepicture", jwtverify,upload.single("profilepicture"), Changeprofilepicture);
userrouter.post("/:username/getuserprofile", jwtverify, getuserprofile);
userrouter.post("/:targetuserId/follow", jwtverify, followuser);
module.exports=userrouter