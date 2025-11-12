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
  const [allProductos, setAllProductos] = useState<Product[]>([]);

  // Estados para los filtros
  const [ocasion, setOcasion] = useState("");
  const [precio, setPrecio] = useState<string[]>([]);
  const [contenido, setContenido] = useState("");
  const [envio, setEnvio] = useState("");

  // Cargar todos los productos al inicio
  useEffect(() => {
    const fetchAllProducts = async () => {
      console.log("--- DEBUG: 1. fetchProducts INICIADO ---");
      setLoading(true);

      try {
        // Checkpoint 2: ¿Está 'db' (la config) viva?
        console.log("--- DEBUG: 2. Config 'db' de Firebase:", db); 
        
        // Usamos "products", la colección correcta.
        let q = collection(db, "products"); 
        console.log("--- DEBUG: 3. Consulta creada. Intentando 'getDocs'...");

        // Checkpoint 3: ¿La consulta se ejecuta?
        const querySnapshot = await getDocs(q);
        
        // SI NO VES EL LOG #4, EL CÓDIGO SE COLGÓ EN 'getDocs'
        console.log("--- DEBUG: 4. ¡Consulta COMPLETADA!", querySnapshot.size, "documentos encontrados.");

        const productosFiltrados = querySnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        })) as Product[];
        
        console.log("--- DEBUG: 5. Productos mapeados:", productosFiltrados);
        setAllProductos(productosFiltrados);

      } catch (error) {
        // Checkpoint 4: ¿Hubo un error que no vimos?
        console.error("--- DEBUG: ¡ERROR ATRAPADO EN CATCH! ---", error); 
      
      } finally {
        // Checkpoint 5: ¿Llegamos al final?
        console.log("--- DEBUG: 6. Finalizando, setLoading(false) ---");
        setLoading(false);
      }
    };

    fetchAllProducts();

  }, []);

  // Filtrar productos basado en los filtros seleccionados
  useEffect(() => {
    let filtered = allProductos;

    if (ocasion) {
      filtered = filtered.filter(p => p.ocasion === ocasion);
    }
    if (contenido) {
      filtered = filtered.filter(p => p.contenido === contenido);
    }
    if (envio) {
      filtered = filtered.filter(p => p.envio === envio);
    }
    if (precio.length > 0) {
      filtered = filtered.filter(p => {
        return precio.some(range => {
          const [min, max] = range.split("-").map(Number);
          if (max) {
            return p.price >= min && p.price <= max;
          } else {
            return p.price >= min;
          }
        });
      });
    }

    setProductos(filtered);
  }, [ocasion, precio, contenido, envio, allProductos]);

  const handlePrecioChange = (range: string, checked: boolean) => {
    if (checked) {
      setPrecio([...precio, range]);
    } else {
      setPrecio(precio.filter(p => p !== range));
    }
  };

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
                    onChange={(e) => handlePrecioChange("20-75", e.target.checked)}
                    className="mr-2"
                  />
                  S/ 20 - S/ 75
                </label>
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    checked={precio.includes("75-150")}
                    onChange={(e) => handlePrecioChange("75-150", e.target.checked)}
                    className="mr-2"
                  />
                  S/ 75 - S/ 150
                </label>
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    checked={precio.includes("150-")}
                    onChange={(e) => handlePrecioChange("150-", e.target.checked)}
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