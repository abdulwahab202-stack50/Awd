import mongoose from "mongoose";
import { baseSchemaOptions } from "./schemaOptions.js";

const agentLogSchema = new mongoose.Schema(
  {
    student_id: { type: mongoose.Schema.Types.ObjectId, ref: "Student", default: null, index: true },
    agent_name: { type: String, required: true },
    action: { type: String, required: true },
    summary: { type: String, required: true },
    status: { type: String, required: true, default: "Completed" },
  },
  baseSchemaOptions
);

export const AgentLog = mongoose.model("AgentLog", agentLogSchema);
