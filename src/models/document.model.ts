import mongoose, { Schema, Types, Document as Dt } from "mongoose";

export interface Document extends Dt {
  title: string;
  owner: Types.ObjectId;
  collaborators: {
    user: Types.ObjectId;
    role: "viewer" | "editor";
  }[];
  isPublic: boolean;
}

const DocummentSchema: Schema<Document> = new Schema(
  {
    title: {
      type: String,
      trim: true,
      default: "untitled",
    },

    owner: {
      type: Schema.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    collaborators: [
      {
        user: {
          type: Schema.ObjectId,
          ref: "User",
        },

        role: {
          type: String,
          enum: ["viewer", "editor"],
          default: "viewer",
        },
      },
    ],

    isPublic: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  },
);

const DocumentModel =
  (mongoose.models.Document as mongoose.Model<Document>) ||
  mongoose.model("Document", DocummentSchema);

export default DocumentModel;

