import mongoose, { Schema, Types, Document as Dt } from "mongoose";

export interface Document extends Dt {
  title: string;
  owner: string;
  content: Record<string, any>;
  collaborators: {
    user: string;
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
      type: String,
      ref: "User",
      required: true,
      index: true,
    },

    content: {
      type: Schema.Types.Mixed,
      default: {
        root: {
          children: [],
          direction: null,
          format: "",
          indent: 0,
          type: "root",
          version: 1,
        },
      },
    },

    collaborators: [
      {
        user: {
          type: String,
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
