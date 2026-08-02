const mongoose=require("mongoose")
const bcrypt=require("bcrypt")
const jwt=require("jsonwebtoken")

const userSchema=new mongoose.Schema({
    username:{
        type:String,
        required:[true,"username is required"],
        unique:[true,"username should unique"],
        index:true,
        trim:true
    },
    fullname:{
        type:String,
        required:[true,"fullname is required"],
        index:true
    },email:{
        type:String,
        required:[true,"email is required"],
        unique:[true,"email should unique"],
        trim:true
    },
    password:{
        type:String,
        required:[true,"password is required"],
        trim:true
    },
    profilepicture:{
        type:String,
        required:[true,"profilepic is required"]
    },
    refreshtoken:{
        type:String,
       
    }
})
userSchema.pre("save",async function(next){
    if(!this.isModified("password")) return next
    this.password=await bcrypt.hash(this.password,10)
    next
})
userSchema.methods.generateAccessToken=async function(){
      return jwt.sign({_id:this._id,username:this.username,email:this.email}
        ,process.env.JWT_SECRET,
        {expiresIn:"1d"}) 
}
userSchema.methods.generateRefreshToken=async function(){
    return jwt.sign({_id:this._id,username:this.username,email:this.email}
        ,process.env.JWT_SECRET,
        {expiresIn:"7d"})
}
userSchema.methods.ispasswordcorrect=async function(password){
    return await bcrypt.compare(password,this.password)
}
const userModel= mongoose.model("User",userSchema)

module.exports=userModel