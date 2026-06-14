// File: components/ThreeScene.jsx
"use client";

import { useEffect, useRef, forwardRef, useImperativeHandle } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { TransformControls } from "three/examples/jsm/controls/TransformControls.js";

const ThreeScene = forwardRef(({ onObjectSelect, ...props }, ref) => {
  const canvasRef = useRef(null);
  const sceneRef = useRef(null);
  const draggableObjectsRef = useRef([]);
  const selectedObjectRef = useRef(null);
  const selectionCallbackRef = useRef(onObjectSelect);
  
  // --- MISSING REF ADDED HERE ---
  const transformControlsRef = useRef(null);

  useEffect(() => {
    selectionCallbackRef.current = onObjectSelect;
  }, [onObjectSelect]);

  useImperativeHandle(ref, () => ({
    addObjectToScene(objectType, overrideData = null) {
      if (!sceneRef.current) return;
      const scene = sceneRef.current;
      
      let geometry;
      let color = overrideData ? overrideData.color : "#4ade80"; 
      
      if (objectType === "Cube") geometry = new THREE.BoxGeometry(1.5, 1.5, 1.5);
      else if (objectType === "Sphere") { geometry = new THREE.SphereGeometry(1, 32, 16); if(!overrideData) color = "#60a5fa"; }
      else if (objectType === "Cylinder") { geometry = new THREE.CylinderGeometry(0.8, 0.8, 2, 32); if(!overrideData) color = "#fbbf24"; }
      else if (objectType === "Cone") { geometry = new THREE.ConeGeometry(1, 2, 32); if(!overrideData) color = "#a78bfa"; }
      else if (objectType === "Torus") { geometry = new THREE.TorusGeometry(0.8, 0.3, 16, 50); if(!overrideData) color = "#f472b6"; }
      else return;

      const material = new THREE.MeshStandardMaterial({ color, roughness: 0.2, metalness: 0.1 });
      const mesh = new THREE.Mesh(geometry, material);

      if (overrideData) {
        mesh.position.set(overrideData.position.x, overrideData.position.y, overrideData.position.z);
        mesh.scale.set(overrideData.scale, overrideData.scale, overrideData.scale);
        mesh.uuid = overrideData.uuid;
      } else {
        mesh.position.set((Math.random() - 0.5) * 8, 0.75, (Math.random() - 0.5) * 8);
        mesh.uuid = THREE.MathUtils.generateUUID();
      }
      
      mesh.name = objectType;
      mesh.userData = { 
        originalColor: color, 
        originalScale: overrideData ? overrideData.scale : 1 
      };

      scene.add(mesh);
      draggableObjectsRef.current.push(mesh);
    },

    updateSelectedObjectColor(newColorHex) {
      if(selectedObjectRef.current) {
        selectedObjectRef.current.material.color.set(newColorHex);
        selectedObjectRef.current.userData.originalColor = newColorHex;
      }
    },

    updateSelectedObjectScale(newScaleFactor) {
      if(selectedObjectRef.current) {
        selectedObjectRef.current.scale.set(newScaleFactor, newScaleFactor, newScaleFactor);
        selectedObjectRef.current.userData.originalScale = newScaleFactor;
      }
    },

    getSceneData() {
      return draggableObjectsRef.current.map(mesh => ({
        uuid: mesh.uuid,
        type: mesh.name,
        position: { x: mesh.position.x, y: mesh.position.y, z: mesh.position.z },
        color: mesh.userData.originalColor,
        scale: mesh.userData.originalScale
      }));
    },

    loadSceneData(objectsArray) {
       objectsArray.forEach(obj => {
         this.addObjectToScene(obj.type, obj);
       });
    },

    // --- DELETE OBJECT FUNCTION ---
    deleteSelectedObject() {
      if (selectedObjectRef.current && sceneRef.current) {
        const object = selectedObjectRef.current;
        
        if (transformControlsRef.current) {
          transformControlsRef.current.detach();
        }
        
        sceneRef.current.remove(object);
        
        draggableObjectsRef.current = draggableObjectsRef.current.filter(
          (mesh) => mesh.uuid !== object.uuid
        );
        
        if (object.geometry) object.geometry.dispose();
        if (object.material) {
          if (Array.isArray(object.material)) object.material.forEach(m => m.dispose());
          else object.material.dispose();
        }
        
        selectedObjectRef.current = null;
        
        if (selectionCallbackRef.current) {
          selectionCallbackRef.current(null);
        }
        
        console.log(`Deleted object: ${object.name}`);
      }
    }
  }));

  useEffect(() => {
    if (!canvasRef.current) return;
    draggableObjectsRef.current = [];
    selectedObjectRef.current = null;

    const scene = new THREE.Scene();
    sceneRef.current = scene; 
    scene.background = new THREE.Color("#111111");

    const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.set(0, 5, 12);
    camera.lookAt(0, 0, 0);

    const renderer = new THREE.WebGLRenderer({ canvas: canvasRef.current, antialias: true });
    renderer.setPixelRatio(window.devicePixelRatio);
    renderer.setSize(window.innerWidth, window.innerHeight);

    const orbitControls = new OrbitControls(camera, renderer.domElement);
    orbitControls.enableDamping = true;
    orbitControls.dampingFactor = 0.05;
    orbitControls.maxPolarAngle = Math.PI / 2.1;

    const transformControls = new TransformControls(camera, renderer.domElement);
    // --- ASSIGN REF HERE ---
    transformControlsRef.current = transformControls;
    
    transformControls.addEventListener('dragging-changed', (event) => {
      orbitControls.enabled = !event.value;
    });
    const gizmo = transformControls.getHelper ? transformControls.getHelper() : transformControls;
    scene.add(gizmo);

    const raycaster = new THREE.Raycaster();
    const mouse = new THREE.Vector2();

    const onPointerDown = (event) => {
      if (event.target.tagName !== 'CANVAS') return;
      mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
      mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;

      raycaster.setFromCamera(mouse, camera);
      const intersects = raycaster.intersectObjects(draggableObjectsRef.current);

      if (intersects.length > 0) {
        const object = intersects[0].object;
        if (selectedObjectRef.current === object) return;

        if (selectedObjectRef.current) {
          selectedObjectRef.current.material.color.set(selectedObjectRef.current.userData.originalColor);
        }

        object.material.color.set(0xffaaaa); 
        selectedObjectRef.current = object;
        transformControls.attach(object);

        if (selectionCallbackRef.current) {
          const hexColor = "#" + new THREE.Color(object.userData.originalColor).getHexString();
          selectionCallbackRef.current({
            id: object.uuid, name: object.name, color: hexColor, scale: object.userData.originalScale
          });
        }
      } else {
        if (transformControls.dragging) return;
        if (selectedObjectRef.current) {
          selectedObjectRef.current.material.color.set(selectedObjectRef.current.userData.originalColor);
          selectedObjectRef.current = null;
          if (selectionCallbackRef.current) selectionCallbackRef.current(null); 
        }
        transformControls.detach();
      }
    };
    window.addEventListener('pointerdown', onPointerDown);

    scene.add(new THREE.AmbientLight(0xffffff, 0.6));
    const dl = new THREE.DirectionalLight(0xffffff, 1.0); dl.position.set(5, 10, 7); scene.add(dl);
    scene.add(new THREE.GridHelper(20, 20, 0xee0000, 0x222222));

    let animationFrameId;
    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);
      orbitControls.update(); renderer.render(scene, camera);
    };
    animate();

    const handleResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix(); renderer.setSize(window.innerWidth, window.innerHeight);
    };
    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("pointerdown", onPointerDown);
      cancelAnimationFrame(animationFrameId);
      transformControls.detach(); transformControls.dispose(); orbitControls.dispose();
      draggableObjectsRef.current = []; selectedObjectRef.current = null; renderer.dispose();
    };
  }, []); 

  return <canvas ref={canvasRef} className="absolute inset-0 z-0 h-full w-full outline-none" />;
});
ThreeScene.displayName = "ThreeScene";
export default ThreeScene;