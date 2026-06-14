// File: models/Scene.js
import mongoose from "mongoose";

// 3D অবজেক্টের জন্য সাব-স্কিমা
const ObjectSchema = new mongoose.Schema({
  uuid: String,
  type: String,
  position: { x: Number, y: Number, z: Number },
  color: String,
  scale: Number
});

// মূল Scene স্কিমা
const SceneSchema = new mongoose.Schema(
  {
    userId: { 
      type: mongoose.Schema.Types.ObjectId, 
      ref: 'User', 
      required: true, 
      unique: true 
    },
    objects: [ObjectSchema]
  }, 
  { timestamps: true }
);

// Next.js এর জন্য মডেল কম্পাইল চেক
const Scene = mongoose.models.Scene || mongoose.model("Scene", SceneSchema);

export default Scene;