require("dotenv").config();
const express=require("express")
const connecttodb=require("./src/db/db");
const userrouter = require("./src/routes/user.routes");
const cookieParser = require("cookie-parser");
const postrouter = require("./src/routes/post.routes")
const commentrouter = require("./src/routes/post.routes")



const app =express()

connecttodb()
app.use(express.json())
app.use(cookieParser());
app.use("/api/auth",userrouter)
app.use("/api/posts",postrouter)
app.use("/api/comments",commentrouter)

app.use(express.urlencoded({extended:true,limit:"16kb"}))

module.exports=app