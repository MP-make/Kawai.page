'use client'

import { useState, useEffect } from 'react'
import { createBrowserClient } from '@supabase/ssr'
import AdminProductCard from '../../../../components/admin/AdminProductCard'
import EditProductForm from '../../../../components/admin/EditProductForm'
import CreateProductForm from '../../../../components/admin/CreateProductForm'

interface Product {
  id: string
  name: string
  price: number
  oldPrice?: number
  is_featured: boolean
  image_path: string
  stock_quantity: number
  category_id?: number
  contenido_id?: number
  envio_id?: number
}

export default function ProductosPage() {
  const [productos, setProductos] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [categoriesCount, setCategoriesCount] = useState(0)
  const [showEditModal, setShowEditModal] = useState(false)
  const [editingProduct, setEditingProduct] = useState<Product | null>(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [showCreateModal, setShowCreateModal] = useState(false)

  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  )

  const fetchData = async () => {
    setLoading(true)
    // Fetch products
    const { data: productsData, error: productsError } = await supabase
      .from('products')
      .select('*')

    if (productsError) {
      console.error('Error fetching products:', productsError)
    } else {
      setProductos(productsData || [])
    }

    // Fetch categories count
    const { count, error: countError } = await supabase
      .from('categories')
      .select('*', { count: 'exact', head: true })

    if (countError) {
      console.error('Error fetching categories count:', countError)
    } else {
      setCategoriesCount(count || 0)
    }

    setLoading(false)
  }

  useEffect(() => {
    fetchData()
  }, [])

  const handleDelete = async (id: string) => {
    if (confirm('¿Estás seguro de que quieres eliminar este producto?')) {
      const { error } = await supabase
        .from('products')
        .delete()
        .eq('id', id)

      if (error) {
        console.error('Error deleting product:', error)
        alert('Error eliminando producto')
      } else {
        setProductos(productos.filter(p => p.id !== id))
        alert('Producto eliminado')
      }
    }
  }

  const handleEdit = (product: Product) => {
    setEditingProduct(product)
    setShowEditModal(true)
  }

  const handleUpdate = () => {
    fetchData()
  }

  const handleCreate = async () => {
    await handleUpdate()
    setShowCreateModal(false)
  }

  if (loading) {
    return <div className="text-white">Cargando productos...</div>
  }

  const totalProductos = productos.length
  const productosDestacados = productos.filter(p => p.is_featured).length
  const precioPromedio = productos.length > 0 ? productos.reduce((sum, p) => sum + p.price, 0) / productos.length : 0

  const filteredProductos = productos.filter(p => p.name.toLowerCase().includes(searchTerm.toLowerCase()))

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-white">Ver Productos</h2>
        <div className="flex items-center space-x-4">
          <input
            type="text"
            placeholder="Buscar productos..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <button
            onClick={() => setShowCreateModal(true)}
            className="bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600"
          >
            Crear Producto
          </button>
        </div>
      </div>
      
      {/* Stat Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-sm font-medium text-gray-500">Total Productos</h3>
          <p className="text-2xl font-bold text-gray-900">{totalProductos}</p>
        </div>
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-sm font-medium text-gray-500">Productos Destacados</h3>
          <p className="text-2xl font-bold text-gray-900">{productosDestacados}</p>
        </div>
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-sm font-medium text-gray-500">Precio Promedio</h3>
          <p className="text-2xl font-bold text-gray-900">S/ {precioPromedio.toFixed(2)}</p>
        </div>
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-sm font-medium text-gray-500">Categorías</h3>
          <p className="text-2xl font-bold text-gray-900">{categoriesCount}</p>
        </div>
      </div>

      {/* Product Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {filteredProductos.map((product) => (
          <AdminProductCard
            key={product.id}
            product={product}
            onDelete={handleDelete}
            onEdit={handleEdit}
          />
        ))}
      </div>

      {showEditModal && editingProduct && (
        <EditProductForm
          product={editingProduct}
          onClose={() => setShowEditModal(false)}
          onUpdate={handleUpdate}
        />
      )}

      {showCreateModal && (
        <CreateProductForm
          onClose={() => setShowCreateModal(false)}
          onCreate={handleCreate}
        />
      )}
    </div>
  )
}