const cloudinary=require("cloudinary").v2
const fs=require("fs")
const Apierror = require("../utils/Apierror");

cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET
})

const uploadoncloudinary=async(localfilepath)=>{
    if(!localfilepath){
        throw new Apierror(400,"image path missing")
    }
    try{
        const response= await cloudinary.uploader.upload(localfilepath,
        {resource_type: "auto"
    })
    
        
        
        return response;
   
}
catch (error) {
        console.log("Cloudinary upload error:", error);

       
        return null;
    }
}
module.exports=uploadoncloudinary