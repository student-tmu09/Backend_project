const mongoose=require('mongoose')
const connecttodb=async()=>{
    try{
        const connectioninstance=await mongoose.connect(process.env.MONGO_URI)
        console.log("Server is connected to Database connection instance :",connectioninstance.connection.host)
    }catch(error){
        console.log("Error while connected to DataBase",error)
        process.exit(1);
    }

}
module.exports=connecttodb

