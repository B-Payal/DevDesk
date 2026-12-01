import app from "./app.js";
import "dotenv/config";
import connect from "./config/db.js";


const port = process.env.PORT;

const startDB = async ()=>{
    try{
    await connect();
    app.listen(port , ()=>{
        console.log("server is running");

    })}catch(error){
        console.log("error",error);
        process.exit(1);
    }
    
}

startDB();