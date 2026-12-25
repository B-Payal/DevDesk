import mongoose, { Schema } from "mongoose";

const auditSchema = new Schema(
    {
        workspaceId: {
            type: Schema.Types.ObjectId,
            ref: "Workspace",
            required: true,
            index: true
        },

        objective: {
            type: String,
            required: true,
            trim: true
        },

        status: {
            type: String,
            enum: ["queued", "running", "completed", "failed"],
            default: "queued",
            required: true
        },

        jobId: {
            type: String,
            default: null
        },

        plan: {
            type: [Schema.Types.Mixed],
            default: []
        },

        researchResults: {
            type: [Schema.Types.Mixed],
            default: []
        },

        findings: {
            type: [Schema.Types.Mixed],
            default: []
        },

        verifiedFindings: {
            type: [Schema.Types.Mixed],
            default: []
        },

        report: {
            type: String,
            default: null
        },

        auditErrors: {
            type: [Schema.Types.Mixed],
            default: []
        }
    },
    {
        timestamps: true
    }
);

const Audit = mongoose.model("Audit", auditSchema);

export default Audit;