// import mongoose, { Schema, Document } from "mongoose";

// export interface User extends Document {
//   username: string;
//   email: string;
//   profilePic: {
//     url: string;
//     publicId: string;
//   };
//   password: string;
// }

// const UserSchema: Schema<User> = new Schema(
//   {
//     username: {
//       type: String,
//       required: true,
//       unique: true,
//       trim: true,
//       lowercase: true,
//     },
//     email: {
//       type: String,
//       required: true,
//       unique: true,
//       trim: true,
//       lowercase: true,
//     },
//     password: {
//       type: String,
//       required: true,
//     },

//     profilePic: {
//       url: {
//         type: String,
//       },
//       publicId: {
//         type: String,
//       },
//     },
//   },
//   {
//     timestamps: true,
//   },
// );

// const UserModel = (mongoose.models.Users as mongoose.Model<User>) || mongoose.model("User",UserSchema)

// export default UserModel