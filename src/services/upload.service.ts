import { Readable } from "node:stream";
import cloudinary from "../config/cloudinary.js";

export const uploadTocloudinary=(buffer: Buffer)=>{
    return new Promise<any>((resolve , reject)=>{
        const uploadStream = cloudinary.uploader.upload_stream({
            resource_type:"raw",
            type:"authenticated",
            folder:"devdesk/documents"


        }
        , (error,result)=>{
            if(error){
                return reject(error)
            }
            if(!result){
                return reject(new Error("Cloudinary upload returned no result"));
            }
            resolve(result);
        })
        Readable.from(buffer).pipe(uploadStream);
    })
}