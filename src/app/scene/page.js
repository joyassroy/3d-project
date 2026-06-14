// File: app/scene/page.js
"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useState, useEffect, useRef } from "react";
import ThreeScene from "@/components/ThreeScene";

export default function ScenePage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const threeSceneRef = useRef();

  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [spawnObjectType, setSpawnObjectType] = useState("Cube");
  
  const [selectedObjectId, setSelectedObjectId] = useState(null); 
  const [currentObjectColor, setCurrentObjectColor] = useState("#ffffff"); 
  const [currentObjectScale, setCurrentObjectScale] = useState(1); 

  // UI status for saving and loading
  const [isSaving, setIsSaving] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  // Available Shapes
  const shapes = ["Cube", "Sphere", "Cylinder", "Cone", "Torus"];

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login");
    }
  }, [status, router]);

  // --- NEW: Fetch Initial Data from MongoDB on Mount ---
  useEffect(() => {
    const fetchSceneData = async () => {
      if (status === "authenticated") {
        try {
          const res = await fetch("/api/scene");
          const data = await res.json();
          
          if (data.objects && data.objects.length > 0 && threeSceneRef.current) {
            threeSceneRef.current.loadSceneData(data.objects);
          }
        } catch (error) {
          console.error("Error loading scene:", error);
        } finally {
          setIsLoading(false);
        }
      }
    };
    
    // Slight delay to ensure Three.js canvas is fully mounted
    if (status === "authenticated") {
      setTimeout(fetchSceneData, 500);
    }
  }, [status]);

  if (status === "loading" || !session) return null;

  const handleOnObjectSelect = (data) => {
    if (data) {
      setSelectedObjectId(data.id);
      setCurrentObjectColor(data.color);
      setCurrentObjectScale(data.scale);
    } else {
      setSelectedObjectId(null);
    }
  }

  const handleAddObject = () => {
    if (threeSceneRef.current) {
      threeSceneRef.current.addObjectToScene(spawnObjectType);
    }
    setIsDialogOpen(false); 
  };

  const handleColorChange = (e) => {
    const newColor = e.target.value;
    setCurrentObjectColor(newColor);
    if(threeSceneRef.current) threeSceneRef.current.updateSelectedObjectColor(newColor);
  }

  const handleScaleChange = (e) => {
    const newScale = parseFloat(e.target.value);
    setCurrentObjectScale(newScale);
    if(threeSceneRef.current) threeSceneRef.current.updateSelectedObjectScale(newScale);
  }
  const handleDeleteObject = () => {
    // Confirm before deleting
    if (window.confirm("Are you sure you want to delete this object?")) {
      if (threeSceneRef.current) {
        threeSceneRef.current.deleteSelectedObject();
      }
    }
  };

  // --- NEW: Save Logic via API ---
  const handleSaveScene = async () => {
    if (!threeSceneRef.current) return;
    
    setIsSaving(true);
    const objectsData = threeSceneRef.current.getSceneData();

    try {
      const res = await fetch("/api/scene", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ objects: objectsData })
      });
      if(res.ok) {
        alert("Success: Scene saved successfully to the database! 🎉");
      } else {
        alert("Error: Failed to save the scene.");
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <main className="relative h-[100dvh] w-screen overflow-hidden bg-black">
      
      <ThreeScene ref={threeSceneRef} onObjectSelect={handleOnObjectSelect} />

      {/* Loading Overlay */}
      {isLoading && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md">
           <div className="text-white text-xl font-bold animate-pulse">Loading Your 3D World...</div>
        </div>
      )}

      <div className="absolute inset-0 z-10 pointer-events-none p-4 md:p-8">
        
        <div className="flex w-full justify-between items-start">
          {/* Save Button */}
          <button 
            onClick={handleSaveScene}
            disabled={isSaving}
            className="pointer-events-auto flex items-center gap-2 rounded-full border-2 border-black bg-red-600 px-4 py-2 text-sm md:px-6 md:py-2 md:text-base font-bold text-white shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] hover:bg-red-500 disabled:opacity-50"
          >
            {isSaving ? "Saving..." : "Save ❯"}
          </button>

          <div className="relative pointer-events-auto">
            <button
              onClick={() => setIsDialogOpen(!isDialogOpen)}
              className="flex items-center gap-2 rounded-full border-2 border-black bg-red-600 px-4 py-2 text-sm md:px-6 md:py-2 md:text-base font-bold text-white shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] hover:bg-red-500"
            >
              Add Object
            </button>

            {isDialogOpen && (
              <div className="absolute right-0 top-14 mt-2 w-56 rounded-2xl bg-white p-5 text-black shadow-2xl origin-top-right">
                <h3 className="mb-3 text-lg font-bold">Add Shape</h3>
                <div className="space-y-3 max-h-48 overflow-y-auto">
                  {/* NEW SHAPES RENDERED HERE */}
                  {shapes.map((obj) => (
                    <label key={obj} className="flex cursor-pointer items-center gap-3">
                      <input type="radio" value={obj} checked={spawnObjectType === obj} onChange={(e) => setSpawnObjectType(e.target.value)} className="h-4 w-4 cursor-pointer accent-red-600" />
                      <span className="text-sm font-medium">{obj}</span>
                    </label>
                  ))}
                </div>
                <div className="mt-5 flex justify-center">
                  <button onClick={handleAddObject} className="w-full rounded-full bg-red-600 py-2 font-bold text-white transition-colors hover:bg-red-500">Add</button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* PROPERTY PANEL */}
        {selectedObjectId && (
            <div className="absolute bottom-6 left-1/2 -translate-x-1/2 pointer-events-auto w-[90%] max-w-sm rounded-2xl bg-neutral-800/90 backdrop-blur-sm p-6 text-white shadow-2xl border border-neutral-700">
                <h3 className="mb-5 text-center text-lg font-extrabold border-b border-neutral-700 pb-3">Object Editor</h3>
                
                <div className="space-y-6">
                    <div className="space-y-2">
                        <label className="text-sm font-medium flex justify-between text-neutral-300">
                            Scale / Size <span className="font-mono text-red-400">{currentObjectScale.toFixed(2)}x</span>
                        </label>
                        <input 
                            type="range" min="0.2" max="3.0" step="0.05"
                            value={currentObjectScale} onChange={handleScaleChange}
                            className="w-full h-2 bg-neutral-600 rounded-lg appearance-none cursor-pointer accent-red-500"
                        />
                    </div>
                    <div className="space-y-2">
                        <label className="text-sm font-medium text-neutral-300">Object Color</label>
                        <div className="flex items-center gap-3">
                            <input 
                                type="color" value={currentObjectColor} onChange={handleColorChange}
                                className="h-10 w-full cursor-pointer rounded-lg border-0 bg-transparent outline-none"
                            />
                            <span className="font-mono text-sm uppercase bg-black px-4 py-2 rounded-md">{currentObjectColor}</span>
                        </div>
                    </div>
                    {/* Delete Button */}
                    <div className="pt-4 mt-2 border-t border-neutral-700 flex justify-center">
                        <button 
                            onClick={handleDeleteObject}
                            className="flex items-center gap-2 px-6 py-2 rounded-lg bg-red-600/20 text-red-500 font-bold hover:bg-red-600 hover:text-white transition-colors border border-red-600/30"
                        >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
                            Delete Object
                        </button>
                    </div>
                </div>
            </div>
        )}
      </div>
    </main>
  );
}