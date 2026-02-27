"use client";

import { useRef, useEffect, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { ShaderAnimation } from "@/components/ui/shader-animation";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

export default function VehicleMotionSequence() {
  const rootRef = useRef<HTMLDivElement>(null);
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const pathRef = useRef<HTMLDivElement>(null);
  const animatedCarRef = useRef<HTMLImageElement>(null);
  const motionTrailRef = useRef<HTMLDivElement>(null);
  const animatedTextCharsRef = useRef<(HTMLSpanElement | null)[]>([]);
  const dynamicContentRef = useRef<HTMLDivElement>(null);
  const statsPanelOneRef = useRef<HTMLDivElement>(null);
  const statsPanelTwoRef = useRef<HTMLDivElement>(null);
  const statsPanelThreeRef = useRef<HTMLDivElement>(null);
  const statsPanelFourRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      // Return early if elements are not firmly in DOM
      if (!animatedCarRef.current || !motionTrailRef.current || !dynamicContentRef.current || !scrollAreaRef.current || !pathRef.current) return;

      const movingCar = animatedCarRef.current;
      const motionIndicator = motionTrailRef.current;
      const contentDisplay = dynamicContentRef.current;
      const revealingChars = animatedTextCharsRef.current.filter(Boolean) as HTMLSpanElement[];

      const contentRect = contentDisplay.getBoundingClientRect();
      const charPositions = revealingChars.map((char) => char.offsetLeft);

      // Constants from original html
      const viewportWidth = window.innerWidth;
      const carWidth = 150; // Approximated car width matching the hardcoded GSAP logic
      const finalPosition = viewportWidth - carWidth;

      gsap.to(movingCar, {
        scrollTrigger: {
          trigger: scrollAreaRef.current,
          start: "top top",
          end: "bottom top",
          scrub: true,
          pin: pathRef.current,
        },
        x: finalPosition,
        ease: "none",
        onUpdate: function () {
          const vehicleX = (gsap.getProperty(movingCar, "x") as number) + carWidth / 2;
          revealingChars.forEach((char, i) => {
            const charX = contentRect.left + charPositions[i];
            if (vehicleX >= charX) {
              char.style.opacity = "1";
            } else {
              char.style.opacity = "0";
            }
          });
          gsap.set(motionIndicator, { width: vehicleX });
        },
      });

      // Animate Info Boxes
      const statsPanels = [
        { ref: statsPanelOneRef.current, start: "top+=400" },
        { ref: statsPanelTwoRef.current, start: "top+=600" },
        { ref: statsPanelThreeRef.current, start: "top+=800" },
        { ref: statsPanelFourRef.current, start: "top+=1000" },
      ];

      statsPanels.forEach((panel, index) => {
        if (!panel.ref) return;
        gsap.to(panel.ref, {
          scrollTrigger: {
            trigger: scrollAreaRef.current,
            start: `${panel.start} top`,
            end: `+=${200} top`,
            scrub: true,
          },
          opacity: 1,
        });
      });
    },
    { scope: rootRef, dependencies: [] }
  );

  const displayGreeting = "WELCOME ITZFIZZ".split("");

  return (
    <div ref={rootRef} className="relative w-full h-full min-h-screen">
      <div className="fixed inset-0 z-0 pointer-events-none">
        <ShaderAnimation />
      </div>

      <div className="section z-10" ref={scrollAreaRef}>
        <div className="track" ref={pathRef}>
          <div className="road" id="road">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="https://paraschaturvedi.github.io/car-scroll-animation/McLaren%20720S%202022%20top%20view.png"
              alt="car"
              className="car"
              ref={animatedCarRef}
            />
            <div className="trail" ref={motionTrailRef} />
            <div className="value-add" ref={dynamicContentRef} style={{ top: "30%" }}>
              {displayGreeting.map((char, index) => (
                <span
                  key={index}
                  className="value-letter"
                  ref={(el) => {
                    if (el) animatedTextCharsRef.current[index] = el;
                  }}
                >
                  {char === " " ? "\u00A0" : char}
                </span>
              ))}
            </div>
          </div>
          <div className="text-box" ref={statsPanelOneRef} id="box1" style={{ top: "5%", right: "30%" }}>
            <span className="num-box">58%</span> Increase in pick up point use
          </div>
          <div className="text-box" ref={statsPanelTwoRef} id="box2" style={{ bottom: "5%", right: "35%" }}>
            <span className="num-box">23%</span> Decreased in customer phone calls
          </div>
          <div className="text-box" ref={statsPanelThreeRef} id="box3" style={{ top: "5%", right: "10%" }}>
            <span className="num-box">27%</span> Increase in pick up point use
          </div>
          <div className="text-box" ref={statsPanelFourRef} id="box4" style={{ bottom: "5%", right: "12.5%" }}>
            <span className="num-box">40%</span> Decreased in customer phone calls
          </div>
        </div>
      </div>
    </div>
  );
}
