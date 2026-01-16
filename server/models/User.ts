import mongoose from "mongoose";

export interface IUser extends mongoose.Document {
  name: String;
  email: String;
  password?: String;
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema = new mongoose.Schema<IUser>({
  name: {
    type: String,
    required: true,
    trim: true
  },
  email: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    lowercase: true
  },
  password: {
    type: String,
    required: true
  }
}, { timestamps: true })

const UserModel = mongoose.model<IUser>("User", UserSchema)

export default UserModel;