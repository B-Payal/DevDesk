import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import {Request , Response} from "express";
import User from "../models/user.model.js";
import 'dotenv/config';



export const registrationController = async (req:Request , res:Response) =>{
    try {
        const {name , email , password}= req.body;
        const exists = await User.findOne({email});
        if(exists){
            return res.status(409).json({success:false , message:"user already exists"})


        }
        const hashed = await bcrypt.hash(password , 10);
        const user = await User.create({name:name , email:email , password:hashed});
        if (!user) {
    return res.status(401).json({
        success: false,
        message: "Invalid email or password"
    });
}
        return res.status(201).json({success:true , user: {
        id: user._id,
        name: user.name,
        email: user.email,
      } , message:"user created successfully"})


        
    } catch (error) {
        console.error(error);
        return res.status(500).json({success:false , message:"server error occurred"});
    }

}

export const loginController = async (req: Request , res:Response)=>{
    try{
    const {email, password}=req.body;
    if(!email || !password){
        return res.status(400).json({status:false , message:"email and password are required"})
    }
    const user = await User.findOne({email:email.toLowerCase()}).select("+password");
    if (!user) {
    return res.status(401).json({
        success: false,
        message: "Invalid email or password"
    });
}
    const compare = await bcrypt.compare(password , user.password);
    if(!compare){
        return res.status(401).json({status:false , message:"token invalid"});
    }
    const secret = process.env.JWT_SECRET;

if (!secret) {
    throw new Error("JWT_SECRET is missing");
}

const token = jwt.sign(
    { userId: user._id.toString() },
    secret,
    { expiresIn: "1d" }
);

    return res.status(200).json({
      success: true,
      message: "Login successful",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
      },
    });}catch(error)
    {
        console.error(error);
        res.status(500).json({success:false , message:"server error"})

    }
}