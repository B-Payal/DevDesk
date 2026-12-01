import { createWorkspaceController , getMyWorkspaces , addNewMember } from "../controllers/workspace.controller.js";
import {Router} from "express";
import {authMiddleware} from "../middlewares/auth.middleware.js";

const router = Router();

router.post("/" , authMiddleware , createWorkspaceController);
router.get("/" , authMiddleware , getMyWorkspaces);
router.post("/:workspaceId/members" , authMiddleware , addNewMember);


export default router;