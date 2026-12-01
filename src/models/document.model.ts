import mongoose , {Schema , Document} from "mongoose";

interface IDocument extends Document{
    name:string;
    workspaceId: mongoose.Types.ObjectId;
    uploadedBy:mongoose.Types.ObjectId;
    fileUrl:string;
    fileType:string;
    cloudinaryPublicId: string;
    extractedData: string;
    totalPages: number;
    status: "uploaded" | "processing" | "processed" | "failed";


}

const documentSchema = new Schema<IDocument>({
    name:{
        type:String,
        required:true,
        trim:true
    },
    workspaceId:{
        type:Schema.Types.ObjectId,
        ref:"Workspace",
        required:true
    },
    uploadedBy:{
        type:Schema.Types.ObjectId,
        ref:"User",
        required:true
    },
    fileUrl:{
        type:String,
        required:true
    },
    fileType:{
        type:String,
        required:true
    },
    cloudinaryPublicId:{
        type:String,
        required:true
    },
    extractedData:{
        type: String , 
        default: ""
    },
    totalPages:{
        type: Number,
        default:0
    },
    status:{
        type:String,
        enum:["uploaded" , "processing" , "processed" , "failed"],
        default:"uploaded"
    }

} , {timestamps:true})

const DocumentModel = mongoose.model<IDocument>("Document" , documentSchema);

export default DocumentModel;