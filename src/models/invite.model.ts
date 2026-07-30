import mongoose, { Document as Dt, Schema, Types } from "mongoose";

export interface Invitation extends Dt {
  document: Types.ObjectId;
  sender: Types.ObjectId;
  receiver: Types.ObjectId;

  role: "viewer" | "editor";

  status: "pending" | "accepted" | "rejected";
}

const InvitationSchema = new Schema<Invitation>(
  {
    document: {
      type: Schema.Types.ObjectId,
      ref: "Document",
      required: true,
      index: true,
    },
    sender: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    receiver: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    role: {
      type: String,
      enum: ["viewer", "editor"],
      default: "viewer",
    },

    status: {
      type: String,
      enum: ["pending", "accepted", "rejected", "cancelled"],
      default: "pending",
    },
  },
  {
    timestamps: true,
  },
);

// Prevent duplicate pending invitations
InvitationSchema.index(
  {
    document: 1,
    receiver: 1,
    status: 1,
  },
  {
    unique: true,
    partialFilterExpression: {
      status: "pending",
    },
  },
);

const InvitationModel =
  (mongoose.models.Invitation as mongoose.Model<Invitation>) ||
  mongoose.model<Invitation>("Invitation", InvitationSchema);

export default InvitationModel;
