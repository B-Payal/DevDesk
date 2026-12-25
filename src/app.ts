import "dotenv/config";
import express from "express";
import cors from "cors";
import authRoutes from "./routes/auth.route.js"
import WorkspaceRoutes from "./routes/workspace.route.js";
import documentRoutes from "./routes/document.route.js";
import aiRoutes from "./routes/ai.route.js";
import auditRoutes from "./routes/audit.route.js"


const app=express();

app.use(express.json());
app.use(cors());

app.get("/" , (req,res)=>{
    res.json({success:true , message:"api is running"});

})
app.use("/api/auth" , authRoutes);
app.use("/api/workspaces" , WorkspaceRoutes);
app.use("/api/documents" , documentRoutes );
app.use("/api/ai", aiRoutes);
app.use("/api/audits" , auditRoutes)
// app.listen(process.env.PORT , ()=>{
//     console.log(`server is running on port http://localhost:${process.env.PORT}`)
// })

export default app;
