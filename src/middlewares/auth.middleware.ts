import jwt from "jsonwebtoken";
import "dotenv/config";


import {Request , Response , NextFunction} from "express";


export const authMiddleware =  (req: Request , res: Response , next:NextFunction )=>{
    try{
    const authHead = req.headers.authorization;
    if(!authHead?.startsWith("Bearer ")){

        return res.status(401).json({success:false , message:"Authentication required"});
    }
    const token = authHead.split(" ")[1];
    if(!token){
        return res.status(401).json({success:false , message:"token not found"});
    }
    const secret = process.env.JWT_SECRET;
    if(!secret){
        throw new Error("JWT secret is missing");
    }

    const decoded = jwt.verify(token , secret);
    

       req.user = {
      userId: decoded.userId,
    };

    next();
}catch(error){
    console.error(error);
    return res.status(401).json({success:false , message:"invalid or expired token"});
}



}