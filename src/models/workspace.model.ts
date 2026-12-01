import mongoose, {Schema , Document} from "mongoose";


interface IWorkspaceMember {
    userId:mongoose.Types.ObjectId;
    role:"owner" | "member";
    
    
}
export interface IWorkspace extends Document{
    name: string;
    owner:mongoose.Types.ObjectId;
    members:IWorkspaceMember[];

    
}

const workspaceSchema = new Schema<IWorkspace>({
    name:{
        type:String,
        required:true,
        trim:true
    },
    owner:{
        type:Schema.Types.ObjectId,
        ref:"User",
        required:true

    },
    members:[
        {
        userId:{
            type:Schema.Types.ObjectId,
            ref:"User",
            required:true

        },
        role:{
            type:String,
            enum:["owner" , "member"],
            default:"member",

        }
    }
    ]

},{timestamps:true})

const Workspace = mongoose.model<IWorkspace>("WorkSpace" , workspaceSchema );
export default Workspace;