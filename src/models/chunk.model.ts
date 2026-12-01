    import mongoose ,{Schema , Document }from "mongoose";

    interface IChunk extends Document {
        documentId:mongoose.Types.ObjectId;
        workspaceId: mongoose.Types.ObjectId;
        chunkIndex: number;
        text: string;
        embedding?: number[]
    }

    const chunkSchema = new Schema<IChunk>({
        documentId:{
            type:Schema.Types.ObjectId,
            ref:"Document",
            required:true
        },
        workspaceId:{
            type:Schema.Types.ObjectId,
            ref:"Workspace",
            required:true

        },
        chunkIndex:{
            type:Number,
            required:true
        },
        text:{
            type:String,
            required:true
        },
        embedding:{
            type:[Number],
            default:undefined

        }
    },{timestamps:true})

    chunkSchema.index({documentId:1 , chunkIndex:1} , {unique:true});
    chunkSchema.index({workspaceId:1});

    const Chunk = mongoose.model<IChunk>("Chunk" , chunkSchema);

    export default Chunk