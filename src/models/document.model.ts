import mongoose, { Schema, Types, Document as Dt } from "mongoose";

export interface Document extends Dt {
  title: string;
  owner: Types.ObjectId;
  content: string;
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
      required: true,
      trim: true,
    },

    owner: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    content: {
      type: String,
      default: "",
    },

    collaborators: [
      {
        user: {
          type: Schema.Types.ObjectId,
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
