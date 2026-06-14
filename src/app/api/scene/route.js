// File: app/api/scene/route.js
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { connectToDatabase } from "@/lib/mongodb";
import Scene from "@/models/Scene";

// GET method to load user's saved scene
export async function GET(req) {
  try {
    const session = await getServerSession();
    if (!session || !session.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    await connectToDatabase();
    const scene = await Scene.findOne({ userId: session.user.id });

    // Return the objects array, or an empty array if no scene exists yet
    return NextResponse.json({ objects: scene ? scene.objects : [] });
  } catch (error) {
    return NextResponse.json({ error: "Failed to load scene" }, { status: 500 });
  }
}

// POST method to save user's current scene
export async function POST(req) {
  try {
    const session = await getServerSession();
    if (!session || !session.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { objects } = await req.json();
    await connectToDatabase();

    // Find the scene by userId and update it, or create a new one if it doesn't exist (upsert)
    await Scene.findOneAndUpdate(
      { userId: session.user.id },
      { objects: objects },
      { upsert: true, new: true }
    );

    return NextResponse.json({ success: true, message: "Scene saved successfully" });
  } catch (error) {
    return NextResponse.json({ error: "Failed to save scene" }, { status: 500 });
  }
}