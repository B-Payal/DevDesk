import { documentUploadController } from "../controllers/document.controller.js";
import {Router} from "express";
import { authMiddleware } from "../middlewares/auth.middleware.js";
import upload from "../middlewares/upload.middleware.js";



const router= Router();

router.post(
  "/:workspaceId/upload",
  authMiddleware,
  upload.single("file"),
  documentUploadController
);
export default router;