import ProductCard from '../components/products/ProductCard';

export default function Home() {
  // Datos de ejemplo para los productos más vendidos
  const products = [
    {
      title: 'Ramo Astromelia - Lila',
      price: 99,
      imageUrl: '/placeholder.jpg', // Reemplaza con imagen real
      oldPrice: 120,
    },
    {
      title: 'Caja de Chocolates Artesanales',
      price: 45,
      imageUrl: '/placeholder.jpg',
    },
    {
      title: 'Peluche Gigante de Unicornio',
      price: 150,
      imageUrl: '/placeholder.jpg',
    },
    {
      title: 'Decoración para Baby Shower',
      price: 200,
      imageUrl: '/placeholder.jpg',
      oldPrice: 250,
    },
  ];

  return (
    <div className="min-h-screen">
      {/* 1. Banner Principal (Hero Section) */}
      <section className="relative bg-gradient-to-r from-pink-200 to-purple-300 h-96 flex items-center justify-center">
        {/* Imagen de fondo (placeholder) */}
        <div className="absolute inset-0 bg-cover bg-center opacity-20" style={{ backgroundImage: "url('/hero-flores.jpg')" }}></div>
        <div className="relative z-10 text-center text-white">
          <h1 className="text-5xl font-bold mb-4">FLORES MORADAS</h1>
          <p className="text-xl mb-8">Hecho con el corazón</p>
          <button className="bg-pink-500 hover:bg-pink-600 text-white px-8 py-3 rounded-lg font-semibold text-lg transition-colors">
            COMPRAR AHORA
          </button>
        </div>
      </section>

      {/* 2. Sección de Más Vendidos */}
      <section className="py-16 px-6 max-w-7xl mx-auto">
        <h2 className="text-3xl font-bold text-center text-gray-800 mb-12">
          Nuestros productos más vendidos
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {products.map((product, index) => (
            <ProductCard
              key={index}
              title={product.title}
              price={product.price}
              imageUrl={product.imageUrl}
              oldPrice={product.oldPrice}
            />
          ))}
        </div>
      </section>

      {/* 3. Sección de Servicios */}
      <section className="bg-gray-100 py-16 px-6">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl font-bold text-gray-800 mb-4">
            ¿Planeando un Evento?
          </h2>
          <p className="text-lg text-gray-600 mb-8">
            También ofrecemos decoración completa y alquiler de mobiliario para tus fiestas, baby showers y eventos especiales.
          </p>
          <button className="bg-gray-800 hover:bg-gray-900 text-white px-8 py-3 rounded-lg font-semibold text-lg transition-colors">
            COTIZAR DECORACIÓN
          </button>
        </div>
      </section>
    </div>
  );
}
