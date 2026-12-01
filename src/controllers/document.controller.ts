
import { uploadTocloudinary } from "../services/upload.service.js";
import DocumentModel from "../models/document.model.js";
import Workspace from "../models/workspace.model.js";
import { Request, Response } from "express";
import cloudinary from "../config/cloudinary.js";
import mongoose from "mongoose";
import { extractPDFdata } from "../services/pdf.service.js";
import Chunk from "../models/chunk.model.js";
import { chunkText } from "../services/chunking.service.js";
import { generateDocumentEmbeddings } from "../services/embedding.service.js";

export const documentUploadController = async (
  req: Request,
  res: Response
) => {
  let uploadedPublicId: string | undefined;
  let savedDocumentId: mongoose.Types.ObjectId | undefined;


  try {
    const { workspaceId } = req.params;

    const userId = req.user?.userId;
    const file = req.file;

    if (!file) {
      return res.status(400).json({
        success: false,
        message: "PDF file is required",
      });
    }

    if ( typeof workspaceId !=="string" || !mongoose.Types.ObjectId.isValid(workspaceId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid workspace ID",
      });
    }

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    const workspace = await Workspace.findOne({
      _id: workspaceId,
      "members.userId": userId,
    });

    if (!workspace) {
      return res.status(404).json({
        success: false,
        message: "Workspace not found or access denied",
      });
    }

    if (file.buffer.subarray(0, 5).toString() !== "%PDF-") {
      return res.status(400).json({
        success: false,
        message: "Invalid PDF file",
      });
    }
    const result = await uploadTocloudinary(file.buffer);
    uploadedPublicId = result.public_id;
    const extracted= await extractPDFdata(file.buffer);
    if (!extracted.text) {
   throw new Error("No readable text found in PDF");
 
}
const chunks = chunkText(extracted.text);
if(chunks.length==0){
  throw new Error("No chunks generated from PDF")
}

const embeddings = await generateDocumentEmbeddings(chunks);

    

    const document = await DocumentModel.create({
      name: file.originalname,
      workspaceId,
      uploadedBy: userId,
      fileUrl: result.secure_url,
      cloudinaryPublicId: result.public_id,
      extractedData:extracted.text,
      totalPages:extracted.totalPages,
      fileType: file.mimetype,
    
      status: "processing"
    });
    savedDocumentId=document._id;
    const chunkDocuments= chunks.map((text , index)=>({
      documentId:savedDocumentId,
      workspaceId:workspace._id,
      chunkIndex:index,
      text:text,
      embedding:embeddings[index]
    }))
    await Chunk.insertMany(chunkDocuments);
    document.status="processed";
    await document.save();

    return res.status(201).json({
      success: true,
      message: "Document uploaded and processed successfully",
      document,
      totalChunks:chunks.length
    });

  } catch (error) {
    console.error(error);
      if (savedDocumentId) {
      await Chunk.deleteMany({ documentId: savedDocumentId }).catch(
        console.error
      );
      await DocumentModel.findByIdAndDelete(savedDocumentId).catch(
        console.error
      );
    }

    if (uploadedPublicId) {
      await cloudinary.uploader.destroy(uploadedPublicId, {
        resource_type: "raw",
        type: "authenticated",
      }).catch(console.error);
    }

    return res.status(500).json({
      success: false,
      message: "Document upload failed",
    });
  }
};
