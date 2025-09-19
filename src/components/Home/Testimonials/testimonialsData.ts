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

const fetchTestimonials = async (): Promise<Testimonial[]> => {
 
  const url = `${process.env.NEXT_PUBLIC_API_BACKEND_URL}/review-store`;

  try {
    const response = await axios.get(url, {
      headers: {
        "Content-Type": "application/json",
      },
      withCredentials: true, // se necessário
    });
    
    return response.data.reviews.map((item: any) => ({
      _id: item._id,
      review: item.review,
      authorName: item.authorName,
      authorImg: item.authorImg,
      authorRole: item.authorRole,
      rating: item.rating,
      visible: item.visible,
      createdAt: item.createdAt,
    }));
  } catch (error) {
    console.error("Erro ao buscar avaliações:", error);
    throw error;
  }
};

const useTestimonialsData = () => {
  const { setLoading } = useLoading();
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);

  useEffect(() => {
    const loadTestimonials = async () => {
      setLoading(true);
      try {
        const data = await fetchTestimonials();
        const visiveis = data.filter((r) => r.visible);
        setTestimonials(visiveis);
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
  }, [setLoading]);

  return testimonials;
};

export default useTestimonialsData;
