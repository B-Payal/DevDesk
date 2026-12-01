
import User from "../models/user.model.js";
import Workspace from "../models/workspace.model.js";
import {Request , Response} from "express";


export const createWorkspaceController = async (req: Request , res:Response)=>{
    try{
    const {name} = req.body;
    if(!name){
        return res.status(400).json({success:false , message:"name is required"})
    }
    const userId = req.user?.userId;
    if(!userId){
        return res.status(401).json({success:false , message:"authentication is required"});

    }
    const workspace = await Workspace.create({name:name , owner:userId , members:[{userId , role:"owner"}]});
    return res.status(201).json({success:true , message:"workspace created successfully" , workspace});
}catch(err){
    console.error(err);
    return res.status(500).json({success:false , message:"server error"});
}

}


export const getMyWorkspaces= async (req:Request , res: Response)=>{
    try{
    const userid = req.user?.userId;
     if(!userid){
        return res.status(401).json({success:false , message:"authentication is required"});

    }
    const workspaces = await Workspace.find({"members.userId":userid}).populate("members.userId", "name email");;
    return res.status(200).json({success:true , count:workspaces.length,workspaces});
}catch(err){
    console.log(err);
    return res.status(500).json({success:false , error:err});
}


}


export const addNewMember = async (req:Request , res:Response)=>{
    try{
    const {workspaceId} = req.params;
    const {email} = req.body;
    if(!email){
        return res.status(400).json({success:false,message:"email is required"})
    }
    const userId = req.user?.userId;
    const workspace = await Workspace.findOne({_id:workspaceId , owner:userId});
    if(!workspace){
        return res.status(404).json({success:false , message:"workspace not found or permission denied"});

    }
    const newMember = await User.findOne({email:email});
    if(!newMember){
        return res.status(404).json({success:false , message:"user not found"})
    }
    const already = workspace.members.some((m)=>m.userId==newMember._id);
    if(already){
        return res.status(409).json({status:false , message:"user is already a member"});
    }
    workspace.members.push({
        userId:newMember._id,
        role:"member"
    })
    await workspace.save();
    return res.status(200).json({success:"true",message:"user added successfully"});
}catch(err){
    console.log(err);
    return res.status(500).json({success:false , message:"Server error"});
}


}