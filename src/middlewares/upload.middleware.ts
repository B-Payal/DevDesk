import multer from "multer";



const upload =  multer({
    storage:multer.memoryStorage(),
    limits:{
        fileSize:1024*10*1024
    },
    fileFilter:(req,file , cb)=>{
        if(file.mimetype!="application/pdf" || !file.originalname.toLowerCase().endsWith(".pdf")){
            return cb(new Error("only PDF file allowed"));
        }
        cb(null,true);

    }
})

export default upload;