import mongoose, { Schema, Document } from "mongoose";

export interface IUser extends Document {
    username: string;
    email: string;
    password?: string;
    googleId?: string;
}

const userSchema = new Schema<IUser>({
    username: {
        type : String,
        required: true,
    },
    email: {
        type : String,
        required: true,
        unique: true,
    },
    password: {
        type : String,
        required: false,
    },
    googleId: {
        type: String,
        unique: true,
        sparse: true,
    },

});

const userModel = mongoose.model<IUser>("user", userSchema);
export default userModel;