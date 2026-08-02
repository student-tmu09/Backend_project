const mongoose=require("mongoose")

const followschema=new mongoose.Schema(
    {
        follower:{
            type:mongoose.Schema.Types.ObjectId,
            ref:"User",
            required:true,
            index:true,
            unique:true
        },
        following:{
            type:mongoose.Schema.Types.ObjectId,
            ref:"User",
            required:true,
            index:true,
            unique:true
        }
    },{
        timestamps:true
    }
)
followschema.index({follower:1,following:1},{unique:true})
const followModel=mongoose.model("Follow",followschema)

module.exports=followModel