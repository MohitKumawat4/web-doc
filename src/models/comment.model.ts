import mongoose, { Schema, Types, Document as MongooseDocument } from "mongoose";

export interface IThread extends MongooseDocument {
    document: Types.ObjectId;
    anchorId?: string;
    quotedText?: string;
    isResolved: boolean;
    createdBy: Types.ObjectId;
    createdAt: Date;
    updatedAt: Date;
}

const ThreadSchema = new Schema<IThread>(
    {
        document: {
            type: Schema.Types.ObjectId,
            ref: "Document",
            required: true,
            index: true,
        },
        anchorId: {
            type: String,
        },
        quotedText: {
            type: String,
        },
        isResolved: {
            type: Boolean,
            default: false,
        },
        createdBy: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
    },
    { timestamps: true }
);

// same anchor pe duplicate thread na bane
ThreadSchema.index(
    { document: 1, anchorId: 1 },
    {
        unique: true,
        partialFilterExpression: { anchorId: { $exists: true, $type: "string" } },
    }
);

export interface IComment extends MongooseDocument {
    thread: Types.ObjectId;
    document?: Types.ObjectId;
    author: Types.ObjectId;
    content: string;
    createdAt: Date;
    updatedAt: Date;
}

const CommentSchema = new Schema<IComment>(
    {
        thread: {
            type: Schema.Types.ObjectId,
            ref: "Thread",
            required: true,
            index: true,
        },
        document: {
            type: Schema.Types.ObjectId,
            ref: "Document",
        },
        author: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
        content: {
            type: String,
            required: true,
            trim: true,
            maxlength: 2000,
        },
    },
    { timestamps: true }
);

export const ThreadModel =
    (mongoose.models.Thread as mongoose.Model<IThread>) ||
    mongoose.model<IThread>("Thread", ThreadSchema);

export const CommentModel =
    (mongoose.models.Comment as mongoose.Model<IComment>) ||
    mongoose.model<IComment>("Comment", CommentSchema);