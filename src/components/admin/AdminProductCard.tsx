interface ProductCardProps {
  product: {
    id: string
    name: string
    price: number
    image_path: string
    stock_quantity: number
  }
  onDelete: (id: string) => void
  onEdit: (product: any) => void
}

const AdminProductCard = ({ product, onDelete, onEdit }: ProductCardProps) => {
  const isLowStock = product.stock_quantity < 10

  return (
    <div className="bg-white rounded-lg shadow-md overflow-hidden">
      <img
        src={product.image_path}
        alt={product.name}
        className="w-full h-48 object-cover"
      />
      <div className="p-4">
        <h3 className="text-lg font-semibold text-gray-800 mb-2">{product.name}</h3>
        <p className="text-xl font-bold text-gray-900 mb-2">S/ {product.price.toFixed(2)}</p>
        <div className="flex items-center mb-4">
          <span className="text-sm text-gray-600 mr-2">Stock: {product.stock_quantity}</span>
          <span className={`px-2 py-1 text-xs font-medium rounded-full ${isLowStock ? 'bg-red-100 text-red-800' : 'bg-green-100 text-green-800'}`}>
            {isLowStock ? 'Poco Stock' : 'En Stock'}
          </span>
        </div>
        <div className="flex space-x-2">
          <button onClick={() => onEdit(product)} className="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-800 py-2 px-4 rounded-lg font-medium">
            Editar
          </button>
          <button
            onClick={() => onDelete(product.id)}
            className="flex-1 bg-red-600 hover:bg-red-700 text-white py-2 px-4 rounded-lg font-medium"
          >
            Eliminar
          </button>
        </div>
      </div>
    </div>
  )
}

export default AdminProductCard