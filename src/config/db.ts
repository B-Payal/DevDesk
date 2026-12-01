import dns from "dns";
dns.setServers(["8.8.8.8", "1.1.1.1"]);


import mongoose from "mongoose";
import "dotenv/config";

const uri = process.env.MONGO_URI;


const connect = async () :Promise<void> =>{
    if(!uri){
        throw new Error("mongodb uri not found");
    }
    await mongoose.connect(uri);
    console.log("connected to mongodb");
}

export default connect;