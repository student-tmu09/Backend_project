class Apierror extends Error{
    constructor(
        statuscode,
        message="some error occour",
        error=[],
        stack=""

    )
   {
     super(message);

    this.error=error;
    this.success=false;
    this.message=message;
    this.statuscode=statuscode;

    if(stack){
        this.stack=stack
    }else{
        Error.captureStackTrace(this,this.constructure)
    }
   }
}
module.exports=Apierror