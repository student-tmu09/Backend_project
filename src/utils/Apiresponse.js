class Apiresponse extends Response{
    constructor(
        statuscode,
        data,
        message="success",
        success,
        
    ){
        super(message)
        this.statuscode=statuscode;
        this.message=message;
        this.data=data,
        this.success=statuscode<400

    }
}
module.exports=Apiresponse