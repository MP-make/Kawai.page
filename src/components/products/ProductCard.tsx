interface ProductCardProps {
  title: string;
  price: number;
  imageUrl: string;
  oldPrice?: number;
}

const ProductCard = ({ title, price, imageUrl, oldPrice }: ProductCardProps) => {
  return (
    <div className="group relative bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow duration-300">
      {/* Imagen del producto */}
      <div className="relative">
        <img
          src={imageUrl}
          alt={title}
          className="w-full h-48 object-cover"
        />

        {/* Etiqueta de Oferta */}
        {oldPrice && (
          <div className="absolute top-2 left-2 bg-red-500 text-white px-2 py-1 text-xs font-bold rounded">
            Oferta!
          </div>
        )}

        {/* Botón de hover */}
        <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-50 transition-all duration-300 flex items-center justify-center opacity-0 group-hover:opacity-100">
          <button className="bg-pink-500 hover:bg-pink-600 text-white px-4 py-2 rounded-lg font-medium transition-colors">
            Añadir al carrito
          </button>
        </div>
      </div>

      {/* Información del producto */}
      <div className="p-4">
        <h3 className="text-lg font-semibold text-gray-800 mb-2 line-clamp-2">
          {title}
        </h3>

        <div className="flex items-center space-x-2">
          {oldPrice && (
            <span className="text-gray-500 line-through text-sm">
              S/ {oldPrice.toFixed(2)}
            </span>
          )}
          <span className="text-xl font-bold text-gray-900">
            S/ {price.toFixed(2)}
          </span>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;