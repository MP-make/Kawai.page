"use client";

import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import ProductCard from '../../components/products/ProductCard';

interface Product {
  id: string;
  name: string;
  price: number;
  image_path: string;
  oldPrice?: number;
}

export default function Home() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true);
      try {
        const { data, error } = await supabase
          .from('products')
          .select('*')
          .limit(4); // Limitar a 4 productos para la sección de más vendidos

        if (error) {
          console.error('Error fetching products:', error);
          return;
        }

        setProducts(data || []);
      } catch (error) {
        console.error('Error fetching products:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center text-gray-900 dark:text-gray-100">Cargando...</div>;
  }

  return (
    <div className="min-h-screen">
      {/* 1. Banner Principal (Hero Section) */}
      <section className="relative bg-gradient-to-r from-pink-200 to-purple-300 dark:from-pink-800 dark:to-purple-900 h-96 flex items-center justify-center">
        {/* Imagen de fondo (placeholder) */}
        <div className="absolute inset-0 bg-cover bg-center opacity-20" style={{ backgroundImage: "url('/hero-flores.jpg')" }}></div>
        <div className="relative z-10 text-center text-white">
          <h1 className="text-5xl font-bold mb-4">FLORES MORADAS</h1>
          <p className="text-xl mb-8">Hecho con el corazón</p>
          <button className="bg-pink-500 hover:bg-pink-600 dark:bg-pink-600 dark:hover:bg-pink-700 text-white px-8 py-3 rounded-lg font-semibold text-lg transition-colors">
            COMPRAR AHORA
          </button>
        </div>
      </section>

      {/* 2. Sección de Más Vendidos */}
      <section className="py-16 px-6 max-w-7xl mx-auto">
        <h2 className="text-3xl font-bold text-center text-gray-800 dark:text-gray-200 mb-12">
          Nuestros productos más vendidos
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {products.map((product) => (
            <ProductCard
              key={product.id}
              name={product.name}
              price={product.price}
              imagePath={product.image_path}
              oldPrice={product.oldPrice}
            />
          ))}
        </div>
      </section>

      {/* 3. Sección de Servicios */}
      <section className="bg-gray-100 dark:bg-gray-800 py-16 px-6">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl font-bold text-gray-800 dark:text-gray-200 mb-4">
            ¿Planeando un Evento?
          </h2>
          <p className="text-lg text-gray-600 dark:text-gray-400 mb-8">
            También ofrecemos decoración completa y alquiler de mobiliario para tus fiestas, baby showers y eventos especiales.
          </p>
          <button className="bg-gray-800 dark:bg-gray-700 hover:bg-gray-900 dark:hover:bg-gray-600 text-white px-8 py-3 rounded-lg font-semibold text-lg transition-colors">
            COTIZAR DECORACIÓN
          </button>
        </div>
      </section>
    </div>
  );
}
