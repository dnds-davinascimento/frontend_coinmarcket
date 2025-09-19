"use client";

import { useEffect, useState } from "react";
import { useLoading } from "@/app/context/LoaderContext";
import axios from "axios";
import Swal from "sweetalert2";

export interface Testimonial {
  _id: string;
  review: string;
  authorName: string;
  authorImg: string;
  authorRole: string;
  rating: number;
  visible: boolean;
  createdAt: string;
}
interface TestimonialsProductsProps {
  productId: string;
}

interface FetchTestimonialsResponse {
  reviews: RawTestimonial[];
}

interface RawTestimonial {
  _id: string;
  review: string;
  authorName: string;
  authorImg: string;
  authorRole: string;
  rating: number;
  visible: boolean;
  createdAt: string;
}


const useTestimonialsData = (productId) => {
  
  const { setLoading } = useLoading();
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);

useEffect(() => {
  if (!productId) return; // 👈 NÃO FAZ NADA se não tiver productId

  const loadTestimonials = async () => {
    setLoading(true);
    try {
      const url = `${process.env.NEXT_PUBLIC_API_BACKEND_URL}/review-product/${productId}`;
      
      const response = await axios.get<FetchTestimonialsResponse>(url, {
        headers: {
          "Content-Type": "application/json",
        },
        withCredentials: true,
      });

      const { reviews } = response.data;

      const formattedTestimonials = reviews.map((review) => ({
        _id: review._id,
        review: review.review,
        authorName: review.authorName,
        authorImg: review.authorImg,
        authorRole: review.authorRole,
        rating: review.rating,
        visible: review.visible,
        createdAt: new Date(review.createdAt).toLocaleDateString("pt-BR", {
          year: "numeric",
          month: "long",
          day: "numeric",
        }),
      }));

      setTestimonials(formattedTestimonials);
    } catch (error) {
      Swal.fire({
        icon: "error",
        title: "Erro",
        text: "Não foi possível carregar os depoimentos",
      });
    } finally {
      setLoading(false);
    }
  };

  loadTestimonials();
}, [productId, setLoading]); // 👈 coloca productId como dependência também!


  return testimonials;
};

export default useTestimonialsData;
