"use client";

import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import { supabase } from "../../../../lib/supabase";
import ProductCard from "../../../../components/products/ProductCard";

interface Product {
  id: string;
  name: string;
  price: number;
  image_path: string;
  oldPrice?: number;
  ocasion?: string;
  contenido?: string;
  envio?: string;
}

export default function CategoriaPage() {
  const params = useParams();
  const slug = params.slug as string;

  const [productos, setProductos] = useState<Product[]>([]);
  const [categoryName, setCategoryName] = useState<string>("");
  const [loading, setLoading] = useState(true);

  // Estados para los filtros (igual que en tienda)
  const [ocasion, setOcasion] = useState("");
  const [precio, setPrecio] = useState<string[]>([]);
  const [contenido, setContenido] = useState("");
  const [envio, setEnvio] = useState("");

  useEffect(() => {
    const fetchCategoryAndProducts = async () => {
      setLoading(true);

      // First, fetch the category by slug
      const { data: categoryData, error: categoryError } = await supabase
        .from('categories')
        .select('id, name')
        .eq('slug', slug)
        .single();

      if (categoryError || !categoryData) {
        console.error('Category not found:', categoryError);
        setLoading(false);
        return;
      }

      setCategoryName(categoryData.name);

      // Then, fetch products with this category_id
      const { data: productsData, error: productsError } = await supabase
        .from('products')
        .select('*')
        .eq('category_id', categoryData.id);

      if (productsError) {
        console.error('Error fetching products:', productsError);
      } else {
        setProductos(productsData || []);
      }

      setLoading(false);
    };

    if (slug) {
      fetchCategoryAndProducts();
    }
  }, [slug]);

  // Función para filtrar productos (igual que en tienda)
  const filteredProducts = productos.filter((product) => {
    // Filtro por ocasión
    if (ocasion && product.ocasion !== ocasion) return false;
    // Filtro por contenido
    if (contenido && product.contenido !== contenido) return false;
    // Filtro por envío
    if (envio && product.envio !== envio) return false;
    // Filtro por precio
    if (precio.length > 0) {
      const productPrice = product.price;
      const matchesPrice = precio.some((range) => {
        if (range === "20-75") return productPrice >= 20 && productPrice <= 75;
        if (range === "75-150") return productPrice > 75 && productPrice <= 150;
        if (range === "150-") return productPrice > 150;
        return false;
      });
      if (!matchesPrice) return false;
    }
    return true;
  });

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center text-gray-900 dark:text-gray-100">Cargando...</div>;
  }

  if (!categoryName) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <h1 className="text-2xl font-bold text-gray-800 dark:text-gray-200">Categoría no encontrada</h1>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-8">
      <div className="max-w-7xl mx-auto px-6">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Columna Izquierda: Barra Lateral de Filtros */}
          <aside className="lg:w-1/4 bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md">
            <h2 className="text-2xl font-bold text-gray-800 dark:text-gray-200 mb-6">Encuentra el regalo perfecto</h2>

            {/* Filtro 1: Ocasión */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Ocasión</label>
              <select
                value={ocasion}
                onChange={(e) => setOcasion(e.target.value)}
                className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-300 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
              >
                <option value="">Seleccionar</option>
                <option value="aniversario">Aniversario</option>
                <option value="cumpleanos">Cumpleaños</option>
                <option value="graduacion">Graduación</option>
              </select>
            </div>

            {/* Filtro 2: Rango de Precio */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Rango de Precio</label>
              <div className="space-y-2">
                <label className="flex items-center text-gray-700 dark:text-gray-300">
                  <input
                    type="checkbox"
                    checked={precio.includes("20-75")}
                    onChange={(e) => {
                      if (precio.includes("20-75")) {
                        setPrecio(precio.filter((p) => p !== "20-75"));
                      } else {
                        setPrecio([...precio, "20-75"]);
                      }
                    }}
                    className="mr-2"
                  />
                  S/ 20 - S/ 75
                </label>
                <label className="flex items-center text-gray-700 dark:text-gray-300">
                  <input
                    type="checkbox"
                    checked={precio.includes("75-150")}
                    onChange={(e) => {
                      if (precio.includes("75-150")) {
                        setPrecio(precio.filter((p) => p !== "75-150"));
                      } else {
                        setPrecio([...precio, "75-150"]);
                      }
                    }}
                    className="mr-2"
                  />
                  S/ 75 - S/ 150
                </label>
                <label className="flex items-center text-gray-700 dark:text-gray-300">
                  <input
                    type="checkbox"
                    checked={precio.includes("150-")}
                    onChange={(e) => {
                      if (precio.includes("150-")) {
                        setPrecio(precio.filter((p) => p !== "150-"));
                      } else {
                        setPrecio([...precio, "150-"]);
                      }
                    }}
                    className="mr-2"
                  />
                  Más de S/ 150
                </label>
              </div>
            </div>

            {/* Filtro 3: Contenido */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Contenido</label>
              <select
                value={contenido}
                onChange={(e) => setContenido(e.target.value)}
                className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-300 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
              >
                <option value="">Seleccionar</option>
                <option value="snacks">Con Snacks</option>
                <option value="peluche">Con Peluche</option>
                <option value="flores">Solo Flores</option>
              </select>
            </div>

            {/* Filtro 4: Dirección de Envío */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Dirección de Envío</label>
              <div className="space-y-2">
                <label className="flex items-center text-gray-700 dark:text-gray-300">
                  <input
                    type="radio"
                    name="envio"
                    value="pisco"
                    checked={envio === "pisco"}
                    onChange={(e) => setEnvio(e.target.value)}
                    className="mr-2"
                  />
                  Pisco
                </label>
                <label className="flex items-center text-gray-700 dark:text-gray-300">
                  <input
                    type="radio"
                    name="envio"
                    value="ica"
                    checked={envio === "ica"}
                    onChange={(e) => setEnvio(e.target.value)}
                    className="mr-2"
                  />
                  Ica
                </label>
              </div>
            </div>
          </aside>

          {/* Columna Derecha: Vitrina de Productos */}
          <main className="lg:w-3/4">
            {/* Ordenamiento y Título */}
            <div className="mb-6 flex justify-between items-center">
              <h1 className="text-3xl font-bold text-gray-800 dark:text-gray-200">{categoryName}</h1>
              <div>
                <label className="text-sm font-medium text-gray-700 dark:text-gray-300 mr-2">Ordenar por:</label>
                <select className="p-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-300 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100">
                  <option value="recomendados">Recomendados</option>
                  <option value="precio-bajo">Precio: Más bajo</option>
                  <option value="precio-alto">Precio: Más alto</option>
                </select>
              </div>
            </div>

            {/* Cuadrícula de Productos */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
              {filteredProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  name={product.name}
                  price={product.price}
                  imagePath={product.image_path}
                  oldPrice={product.oldPrice}
                />
              ))}
            </div>

            {filteredProducts.length === 0 && (
              <p className="text-gray-600 dark:text-gray-400">No hay productos que coincidan con los filtros seleccionados.</p>
            )}

            {/* Paginación */}
            <nav className="flex justify-center">
              <ul className="flex space-x-2">
                <li>
                  <a href="#" className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700">
                    Anterior
                  </a>
                </li>
                <li>
                  <a href="#" className="px-3 py-2 border border-pink-500 bg-pink-500 text-white rounded-lg">
                    1
                  </a>
                </li>
                <li>
                  <a href="#" className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700">
                    2
                  </a>
                </li>
                <li>
                  <a href="#" className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700">
                    Siguiente
                  </a>
                </li>
              </ul>
            </nav>
          </main>
        </div>
      </div>
    </div>
  );
}