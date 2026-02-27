"use client"

import { useEffect, useRef } from "react"
import * as THREE from "three"

export function ShaderAnimation() {
    const displayContainerRef = useRef<HTMLDivElement>(null)
    const engineStateRef = useRef<{
        camera: THREE.Camera
        scene: THREE.Scene
        renderer: THREE.WebGLRenderer
        uniforms: any
        frameId: number
    } | null>(null)

    useEffect(() => {
        if (!displayContainerRef.current) return

        const wrapper = displayContainerRef.current

        // Vertex shader
        const vertexProgram = `
      void main() {
        gl_Position = vec4( position, 1.0 );
      }
    `

        // Fragment shader
        const fragmentProgram = `
      #define TWO_PI 6.2831853072
      #define PI 3.14159265359

      precision highp float;
      uniform vec2 resolution;
      uniform float time;

      void main(void) {
        vec2 uv = (gl_FragCoord.xy * 2.0 - resolution.xy) / min(resolution.x, resolution.y);
        float t = time*0.05;
        float lineWidth = 0.002;

        vec3 color = vec3(0.0);
        for(int j = 0; j < 3; j++){
          for(int i=0; i < 5; i++){
            color[j] += lineWidth*float(i*i) / abs(fract(t - 0.01*float(j)+float(i)*0.01)*5.0 - length(uv) + mod(uv.x+uv.y, 0.2));
          }
        }
        
        gl_FragColor = vec4(color[0],color[1],color[2],1.0);
      }
    `

        // Initialize Three.js scene
        const mainCamera = new THREE.Camera()
        mainCamera.position.z = 1

        const visualScene = new THREE.Scene()
        const screenGeometry = new THREE.PlaneGeometry(2, 2)

        const renderUniforms = {
            time: { type: "f", value: 1.0 },
            resolution: { type: "v2", value: new THREE.Vector2() },
        }

        const screenMaterial = new THREE.ShaderMaterial({
            uniforms: renderUniforms,
            vertexShader: vertexProgram,
            fragmentShader: fragmentProgram,
        })

        const fullscreenQuad = new THREE.Mesh(screenGeometry, screenMaterial)
        visualScene.add(fullscreenQuad)

        const glRenderEngine = new THREE.WebGLRenderer({ antialias: true })
        glRenderEngine.setPixelRatio(window.devicePixelRatio)

        wrapper.appendChild(glRenderEngine.domElement)

        // Handle window resize
        const onScreenResize = () => {
            const w = wrapper.clientWidth
            const h = wrapper.clientHeight
            glRenderEngine.setSize(w, h)
            renderUniforms.resolution.value.x = glRenderEngine.domElement.width
            renderUniforms.resolution.value.y = glRenderEngine.domElement.height
        }

        // Initial resize
        onScreenResize()
        window.addEventListener("resize", onScreenResize, false)

        // Animation loop
        const renderFrame = () => {
            const frameId = requestAnimationFrame(renderFrame)
            renderUniforms.time.value += 0.05
            glRenderEngine.render(visualScene, mainCamera)

            if (engineStateRef.current) {
                engineStateRef.current.frameId = frameId
            }
        }

        // Store scene references for cleanup
        engineStateRef.current = {
            camera: mainCamera,
            scene: visualScene,
            renderer: glRenderEngine,
            uniforms: renderUniforms,
            frameId: 0,
        }

        // Start animation
        renderFrame()

        // Cleanup function
        return () => {
            window.removeEventListener("resize", onScreenResize)

            if (engineStateRef.current) {
                cancelAnimationFrame(engineStateRef.current.frameId)

                if (wrapper && engineStateRef.current.renderer.domElement) {
                    wrapper.removeChild(engineStateRef.current.renderer.domElement)
                }

                engineStateRef.current.renderer.dispose()
                screenGeometry.dispose()
                screenMaterial.dispose()
            }
        }
    }, [])

    return (
        <div
            ref={displayContainerRef}
            className="w-full h-screen"
            style={{
                background: "#000",
                overflow: "hidden",
            }}
        />
    )
}
