import mongoose from "mongoose";
import { baseSchemaOptions } from "./schemaOptions.js";

const userSchema = new mongoose.Schema(
  {
    full_name: { type: String, required: true, trim: true, minlength: 2, maxlength: 100 },
    email: { type: String, required: true, unique: true, trim: true, lowercase: true },
    password_hash: { type: String, required: true },
    role: { type: String, enum: ["student", "counselor"], default: "student" },
  },
  {
    ...baseSchemaOptions,
    toJSON: {
      virtuals: true,
      versionKey: false,
      transform(_doc, ret) {
        ret.id = String(ret._id);
        delete ret._id;
        delete ret.password_hash;
        return ret;
      },
    },
  }
);

export const User = mongoose.model("User", userSchema);
