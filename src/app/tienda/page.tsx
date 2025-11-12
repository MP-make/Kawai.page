"use client";

import { useState, useEffect } from "react";
import { collection, getDocs } from "firebase/firestore";
import { db } from "../../lib/firebase";
import ProductCard from "../../components/products/ProductCard";

interface Product {
  id: string;
  title: string;
  price: number;
  imageUrl: string;
  oldPrice?: number;
  ocasion?: string;
  contenido?: string;
  envio?: string;
}

export default function Tienda() {
  const [productos, setProductos] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  // Estados para los filtros
  const [ocasion, setOcasion] = useState("");
  const [precio, setPrecio] = useState<string[]>([]);
  const [contenido, setContenido] = useState("");
  const [envio, setEnvio] = useState("");

  useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true);
      console.log("--- Iniciando carga de 'products' ---");

      try {
        // FORZAMOS LA CONSULTA MÁS SIMPLE POSIBLE
        const collectionName = "products"; // ¡En inglés!
        const q = collection(db, collectionName);
        
        const querySnapshot = await getDocs(q);

        console.log(`--- Consulta a '${collectionName}' completada. Documentos: ${querySnapshot.size}`);

        const productosFiltrados = querySnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        })) as Product[];
        
        setProductos(productosFiltrados);

      } catch (error) {
        console.error("--- ¡ERROR EN LA CARGA! ---", error); 
      
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []); // Array vacío para que solo se ejecute UNA VEZ al cargar

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center">Cargando...</div>;
  }

  return (
    <div className="min-h-screen py-8">
      <div className="max-w-7xl mx-auto px-6">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Columna Izquierda: Barra Lateral de Filtros */}
          <aside className="lg:w-1/4 bg-white p-6 rounded-lg shadow-md">
            <h2 className="text-2xl font-bold text-gray-800 mb-6">Encuentra el regalo perfecto</h2>

            {/* Filtro 1: Ocasión */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">Ocasión</label>
              <select
                value={ocasion}
                onChange={(e) => setOcasion(e.target.value)}
                className="w-full p-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-300"
              >
                <option value="">Seleccionar</option>
                <option value="aniversario">Aniversario</option>
                <option value="cumpleanos">Cumpleaños</option>
                <option value="graduacion">Graduación</option>
              </select>
            </div>

            {/* Filtro 2: Rango de Precio */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">Rango de Precio</label>
              <div className="space-y-2">
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    checked={precio.includes("20-75")}
                    onChange={(e) => setPrecio([...precio, "20-75"])}
                    className="mr-2"
                  />
                  S/ 20 - S/ 75
                </label>
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    checked={precio.includes("75-150")}
                    onChange={(e) => setPrecio([...precio, "75-150"])}
                    className="mr-2"
                  />
                  S/ 75 - S/ 150
                </label>
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    checked={precio.includes("150-")}
                    onChange={(e) => setPrecio([...precio, "150-"])}
                    className="mr-2"
                  />
                  Más de S/ 150
                </label>
              </div>
            </div>

            {/* Filtro 3: Contenido */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">Contenido</label>
              <select
                value={contenido}
                onChange={(e) => setContenido(e.target.value)}
                className="w-full p-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-300"
              >
                <option value="">Seleccionar</option>
                <option value="snacks">Con Snacks</option>
                <option value="peluche">Con Peluche</option>
                <option value="flores">Solo Flores</option>
              </select>
            </div>

            {/* Filtro 4: Dirección de Envío */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">Dirección de Envío</label>
              <div className="space-y-2">
                <label className="flex items-center">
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
                <label className="flex items-center">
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
            {/* Ordenamiento */}
            <div className="mb-6 flex justify-between items-center">
              <h1 className="text-3xl font-bold text-gray-800">Tienda</h1>
              <div>
                <label className="text-sm font-medium text-gray-700 mr-2">Ordenar por:</label>
                <select className="p-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-300">
                  <option value="recomendados">Recomendados</option>
                  <option value="precio-bajo">Precio: Más bajo</option>
                  <option value="precio-alto">Precio: Más alto</option>
                </select>
              </div>
            </div>

            {/* Cuadrícula de Productos */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
              {productos.map((product) => (
                <ProductCard
                  key={product.id}
                  title={product.title}
                  price={product.price}
                  imageUrl={product.imageUrl}
                  oldPrice={product.oldPrice}
                />
              ))}
            </div>

            {/* Paginación */}
            <nav className="flex justify-center">
              <ul className="flex space-x-2">
                <li>
                  <a href="#" className="px-3 py-2 border border-gray-300 rounded-lg text-gray-600 hover:bg-gray-100">
                    Anterior
                  </a>
                </li>
                <li>
                  <a href="#" className="px-3 py-2 border border-pink-500 bg-pink-500 text-white rounded-lg">
                    1
                  </a>
                </li>
                <li>
                  <a href="#" className="px-3 py-2 border border-gray-300 rounded-lg text-gray-600 hover:bg-gray-100">
                    2
                  </a>
                </li>
                <li>
                  <a href="#" className="px-3 py-2 border border-gray-300 rounded-lg text-gray-600 hover:bg-gray-100">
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