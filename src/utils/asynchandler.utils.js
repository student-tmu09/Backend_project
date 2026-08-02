const asyncHandler=(fnc)=>(req,res,next)=>{
    try{
        return fnc(req,res,next)
    }catch(error){
        res.status(error.statuscode||500).json({
            success:false,
            message:error.message
        })
    }
}
module.exports=asyncHandler