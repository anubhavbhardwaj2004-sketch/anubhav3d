import React, { useRef, useMemo, useEffect } from "react";
import { useGLTF, useTexture, useAnimations } from "@react-three/drei";
import * as THREE from "three";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";

const Dog = ({ hoveredProject }) => {
  const group = useRef();
  const model = useGLTF("/model/dog.drc.glb");
  const { actions } = useAnimations(model.animations, group);

  // Load Normal Map for the fur look
  const normalTexture = useTexture("/model/dog_normals (1).jpg");

  // Load Matcaps for hover effects
  const matcaps = useTexture({
    tomorrowland: "/matcap/mat-1.png",
    "navy-pier": "/matcap/mat-2.png",
    "msi-chicago": "/matcap/mat-3.png",
    "louise-phone": "/matcap/mat-4.png",
    "kikk-festival": "/matcap/mat-5.png",
    "kennedy-center": "/matcap/mat-10.png",
    "royal-opera": "/matcap/mat-11.png",
  });

  // Prepare materials
  const defaultMaterial = useMemo(() => new THREE.MeshStandardMaterial({
    color: "#0a0a14",
    emissive: "#020205",
    roughness: 0.45,
    metalness: 0.5,
    normalMap: normalTexture,
    normalScale: new THREE.Vector2(1.5, 1.5)
  }), [normalTexture]);

  const eyeMaterial = useMemo(() => new THREE.MeshStandardMaterial({
    color: "#000000",
    roughness: 0.1,
    metalness: 0
  }), []);

  useEffect(() => {
    if (actions && actions[Object.keys(actions)[0]]) {
      actions[Object.keys(actions)[0]].play();
    }

    model.scene.traverse((child) => {
      if (child.isMesh) {
        if (child.name.toLocaleLowerCase().includes("eye")) {
          child.material = eyeMaterial;
        } else if (child.name.includes("DOG")) {
          child.material = defaultMaterial;
        }
      }
    });
  }, [model.scene, actions, defaultMaterial, eyeMaterial]);

  // Handle color/matcap transition on hover
  useGSAP(() => {
    model.scene.traverse((child) => {
      if (child.isMesh && child.name.includes("DOG")) {
        if (hoveredProject) {
          const targetMatcap = matcaps[hoveredProject];
          if (targetMatcap) {
            // Create a temporary matcap material for the transition
            const matcapMaterial = new THREE.MeshMatcapMaterial({
              matcap: targetMatcap,
              transparent: true,
              opacity: 0
            });

            // Swap to matcap and fade in
            child.material = matcapMaterial;
            gsap.to(matcapMaterial, {
              opacity: 1,
              duration: 0.5,
              ease: "power2.out"
            });
          }
        } else {
          // Transition back to default material
          if (child.material instanceof THREE.MeshMatcapMaterial) {
            gsap.to(child.material, {
              opacity: 0,
              duration: 0.4,
              onComplete: () => {
                child.material = defaultMaterial;
              }
            });
          }
        }
      }
    });
  }, { dependencies: [hoveredProject, matcaps, defaultMaterial], scope: group });

  // Scroll animations
  useGSAP(() => {
    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: ".section",
        start: "top top",
        end: "bottom bottom",
        scrub: 1,
      }
    });

    tl.to(model.scene.rotation, {
      y: Math.PI * 0.5,
      duration: 2,
    })
      .to(model.scene.position, {
        x: 0,        // Stay centered
        z: -1.5,     // Move back for depth
        duration: 2,
      }, "second")
      .to(model.scene.rotation, {
        y: Math.PI * 2,
        duration: 3,
      }, "second")
      .to(".left-line", {
        height: 700,
        duration: 2,
      }, "second")
      .to(".right-line", {
        height: 450,
        duration: 2,
      }, "second");

  }, [model.scene]);

  return (
    <group ref={group}>
      <primitive object={model.scene} scale={8} position={[0, -4.5, 0]} rotation={[0, -0.5, 0]} />

      {/* Lights that respond to the scene */}
      <ambientLight intensity={0.4} />
      <directionalLight position={[5, 5, 5]} intensity={1.5} color="#ffffff" />
      <pointLight position={[-5, 2, 2]} intensity={2.5} color="#9000ff" />
      <pointLight position={[5, -2, 2]} intensity={2.5} color="#0066ff" />
      <spotLight position={[0, 10, 0]} intensity={2} angle={0.3} penumbra={1} color="#ffffff" />
    </group>
  );
};

export default Dog;