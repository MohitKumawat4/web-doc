import mongoose, { Schema, Document as Dt } from "mongoose";

export interface User extends Dt {
  name: string;
  email: string;
  emailVerified: boolean;
  image?: string;
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema: Schema<User> = new Schema(
  {
    name: { type: String },
    email: { type: String },
    emailVerified: { type: Boolean },
    image: { type: String },
  },
  {
    timestamps: true,
    strict: false, // better-auth / its plugins may add fields we don't track here
  },
);

const UserModel =
  (mongoose.models.User as mongoose.Model<User>) ||
  mongoose.model<User>("User", UserSchema, "user");

export default UserModel;