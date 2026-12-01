import mongoose , {Schema , Document} from "mongoose";


export interface IUser extends Document{
    name: string , 
    email: string,
    password: string
}


const userSchema = new Schema<IUser>({
    name:{
        type:"String",
        required: true,
        trim:true
    },
    email:{
        type:"string",
        required:true,
        unique:true,
        lowercase:true
    },
    password:{
        type:"string",
        required:true,
        select:false
        }
},{timestamps:true})

const User = mongoose.model<IUser>("User" , userSchema);
export default User;