const  mongoose=require("mongoose")

const postSchema=new mongoose.Schema({
  
    caption:{
        type:String,
        required:[true,"post title is required"],       
    },
    postImage: {
        type: String,
        required: true
    },
    author: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: "User", 
    required: true 
    },

    likes:[
        {
        type:mongoose.Schema.Types.ObjectId,
        ref:"User", 
        }    
    ],
   
    },
        {
            timestamps:true
    })
const postModel=mongoose.model("Post",postSchema)

module.exports=postModel
