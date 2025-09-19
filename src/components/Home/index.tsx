"use client"
import React, { useEffect } from "react";
import Hero from "./Hero";
import Categories from "./Categories";
import NewArrival from "./NewArrivals";
import PromoBanner from "./PromoBanner";
import BestSeller from "./BestSeller";
import CounDown from "./Countdown";
import Testimonials from "./Testimonials";
import Newsletter from "../Common/Newsletter";
import HeroImage from "./HeroImage";
import StoreLocations from "./StoreLocations";

const Home = () => {
  useEffect(() => {
    // Verifica se é a primeira vez que o componente é montado
    const hasBeenMounted = localStorage.getItem('hasBeenMounted');
    
    if (!hasBeenMounted) {
      localStorage.setItem('hasBeenMounted', 'true');
      window.location.reload();
    }
  }, []);

  return (
    <main>
      <HeroImage/>
      {/* <Hero /> */}
      {/* <Categories /> */}
      {/* <PromoBanner /> */}
      <NewArrival />
      {/* <CounDown /> */}
      {/* <BestSeller /> */}
      <Testimonials />
      <Newsletter />
      <StoreLocations/>
    </main>
  );
};

export default Home;