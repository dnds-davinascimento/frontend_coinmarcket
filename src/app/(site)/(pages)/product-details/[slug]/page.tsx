// app/(site)/(pages)/product-details/[slug]/page.tsx
import { Metadata } from "next";
import ShopDetails from "@/components/ShopDetails";



export async function generateMetadata(props: any): Promise<Metadata> {
  // Obtém o slug da URL
  const { params } = props;
  const { slug } = params;
  // Decodifica o slug
  
    let imageUrl = `https://croidistribuidora.com.br/_next/image?url=%2Fimages%2Flogo%2Flogo.png&w=1200&q=75`; // Valor padrão
    let description = `Veja os detalhes do produto ${slug}.`; // Valor padrão

    try {
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_BACKEND_URL}/products/slug/${encodeURIComponent(slug)}`, {
      next: { revalidate: 60 },
    });
    

    if (res.ok) {
      const product = await res.json();
      imageUrl = product?.imgs?.[0]?.url || imageUrl;
      description = product?.seodescription || description;
    }
  } catch (e) {
    console.error("Erro ao buscar detalhes do produto:", e);
  }
  return {
    title: `Detalhes do Produto - ${slug}`,
    description: description, // Descrição do produto
    openGraph: {
      title: `Detalhes do Produto - ${slug}`,
      description: description, // Descrição do produto,
      url: `https://croidistribuidora.com.br/product-details/${slug}`, // Substitua pelo URL real
      images: [
        {
          url: imageUrl, // URL da imagem do produto
          width: 800, // Largura da imagem
          height: 600, // Altura da imagem
          alt: `Imagem do produto ${slug}`,
        },
      ],
    },
    twitter: {
      title: `Detalhes do Produto - ${slug}`,
      description: description, // Descrição do produto,
      card: "summary_large_image",
      images: [imageUrl], // URL da imagem do produto
    },
    keywords: [`produto`, slug, `detalhes`],
    alternates: {
      canonical: `https://croidistribuidora.com.br/product-details/${slug}`, // Substitua pelo URL real
    }
  };
}


// 👇 Página principal
export default async function ProductDetailsPage(props: any) {
  // Obtém o slug da URL
  const { params } = props;
  const { slug } = params;
  // Decodifica o slug
  

  return (
    <div className="container mx-auto px-4">
      <h1 className="text-2xl font-bold mb-4">Detalhes do Produto: {slug}</h1>
      <ShopDetails slug={slug} />
    </div>
  );
}

// Isso só funciona se você souber todos os slugs no momento do build
export async function generateStaticParams() {
  if (process.env.NODE_ENV === "development") return [];

  try {
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_BACKEND_URL}/products`);

    if (!res.ok) return [];

    const products = await res.json();

return products.map((product: any) => ({
  slug: product.slug,
}));
  } catch (err) {
    console.error("Erro inesperado em generateStaticParams:", err);
    return [];
  }
}



