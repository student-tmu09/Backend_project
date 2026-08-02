const  mongoose=require("mongoose")

const commentSchema=new mongoose.Schema({
    post:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"Post",
        required:true
    },
    text:{
        type:String,
        required:[true,"post title is required"],       
    }, 
    author: { 
        type: mongoose.Schema.Types.ObjectId, 
        ref: "User", 
        required: true 
    },

    },
        {
        timestamps:true
    })
const commentModel=mongoose.model("Comment",commentSchema)

module.exports=commentModel
