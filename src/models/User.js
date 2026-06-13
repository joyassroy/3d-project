// File: models/User.js
import mongoose from "mongoose";

// Define the structure of the User document
const UserSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Please provide a name"],
    },
    email: {
      type: String,
      required: [true, "Please provide an email"],
      unique: true,
      match: [
        /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/,
        "Please provide a valid email address",
      ],
    },
    password: {
      type: String,
      required: [true, "Please provide a password"],
    },
  },
  { timestamps: true } // Automatically manages createdAt and updatedAt fields
);

// Prevent mongoose from compiling the model multiple times in Next.js
const User = mongoose.models.User || mongoose.model("User", UserSchema);

export default User;