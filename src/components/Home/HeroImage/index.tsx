"use client";

import { useState, useEffect } from "react";
import Image from "next/image";

interface HeroItem {
  type: "image" | "video";
  srcDesk: string;
  srcMobile: string;
  alt: string;
}

const heroItems: HeroItem[] = [
  {
    type: "image",
    srcDesk: "/images/hero/bgDesk.png",
    srcMobile: "/images/hero/bgMobile1080x960.png",
    alt: "Promoção 1",
  },
  {
    type: "video",
    srcDesk: "/images/hero/bgDeskVideo.mp4",
    srcMobile: "/images/hero/bgDeskVideo1080x960.mp4",
    alt: "Promoção Black Friday",
  },
];

export default function HeroCarousel() {
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % heroItems.length);
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  const prevItem = () => {
    setCurrentIndex((prev) =>
      prev === 0 ? heroItems.length - 1 : prev - 1
    );
  };

  const nextItem = () => {
    setCurrentIndex((prev) => (prev + 1) % heroItems.length);
  };

  return (
    <section className="overflow-hidden  pt-35 relative">
      <div className="w-full mx-auto sm:px-8 xl:px-0 relative">
        <div className="flex transition-transform duration-700 ease-in-out"
          style={{ transform: `translateX(-${currentIndex * 100}%)` }}>
          {heroItems.map((item, idx) => (
            <div key={idx} className="w-full flex-shrink-0 h-[500px] sm:h-[600px] md:h-[700px] lg:h-[800px] relative">
              {item.type === "image" ? (
                <>
                  <Image
                    src={item.srcDesk}
                    alt={item.alt}
                    className="hidden md:block w-full h-auto object-contain "
                    width={1920}
                    height={1080}
                    priority
                  />
                  <Image
                    src={item.srcMobile}
                    alt={item.alt}
                    className="block md:hidden w-full h-full object-contain"
                    width={1080}
                    height={1080}
                    priority
                  />

                </>
              ) : (
                <>
                  <video
                    className="hidden md:block w-full h-auto object-contain "
                    src={item.srcDesk}
                    width={1920}
                    height={1080}
                    autoPlay
                    loop
                    muted
                    playsInline
                  />
                  <video
                    className="block md:hidden w-full h-full object-contain"
                    src={item.srcMobile}
                    width={1080}
                    height={1080}
                    autoPlay
                    loop
                    muted
                    playsInline
                  />
                </>
              )}
            </div>
          ))}
        </div>

        {/* Botões */}
        <button
          onClick={prevItem}
          className="absolute left-4 top-1/2 transform -translate-y-1/2 bg-black bg-opacity-50 text-white p-2 rounded-full"
        >
          ◀
        </button>
        <button
          onClick={nextItem}
          className="absolute right-4 top-1/2 transform -translate-y-1/2 bg-black bg-opacity-50 text-white p-2 rounded-full"
        >
          ▶
        </button>
      </div>
    </section>
  );
}