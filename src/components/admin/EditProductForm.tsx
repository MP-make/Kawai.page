'use client'

import { useState, useEffect } from 'react'
import { createBrowserClient } from '@supabase/ssr'

interface EditProductFormProps {
  product: {
    id: string
    name: string
    price: number
    oldPrice?: number
    category_id?: number
    contenido_id?: number
    envio_id?: number
    is_featured: boolean
    image_path: string
    stock_quantity: number
  }
  onClose: () => void
  onUpdate: () => void
}

export default function EditProductForm({ product, onClose, onUpdate }: EditProductFormProps) {
  const [name, setName] = useState(product.name)
  const [price, setPrice] = useState(product.price.toString())
  const [oldPrice, setOldPrice] = useState(product.oldPrice?.toString() || '')
  const [ocasion, setOcasion] = useState<number[]>([])
  const [contenido, setContenido] = useState<number | ''>(product.contenido_id || '')
  const [envio, setEnvio] = useState<number | ''>(product.envio_id || '')
  const [isFeatured, setIsFeatured] = useState(product.is_featured)
  const [imageFile, setImageFile] = useState<File | null>(null)
  const [categories, setCategories] = useState<{id: number, name: string}[]>([])
  const [occasions, setOccasions] = useState<{id: number, name: string}[]>([])
  const [envios, setEnvios] = useState<{id: number, name: string}[]>([])
  const [contenidos, setContenidos] = useState<{id: number, name: string}[]>([])
  const [categoryId, setCategoryId] = useState<number | ''>(product.category_id || '')
  const [stock, setStock] = useState(product.stock_quantity.toString())
  const [loading, setLoading] = useState(false)

  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  )

  useEffect(() => {
    const loadData = async () => {
      // Load categories, occasions, envios, contenidos
      const [categoriesRes, occasionsRes, enviosRes, contenidosRes] = await Promise.all([
        supabase.from('categories').select('id, name'),
        supabase.from('occasions').select('id, name'),
        supabase.from('envios').select('id, name'),
        supabase.from('contenidos').select('id, name')
      ])

      setCategories(categoriesRes.data || [])
      setOccasions(occasionsRes.data || [])
      setEnvios(enviosRes.data || [])
      setContenidos(contenidosRes.data || [])

      // Load selected occasions for this product
      const { data: productOccasions, error } = await supabase
        .from('product_occasions')
        .select('occasion_id')
        .eq('product_id', product.id)

      if (!error) {
        setOcasion(productOccasions.map(po => po.occasion_id))
      }
    }
    loadData()
  }, [product.id])

  const handleOcasionChange = (id: number, checked: boolean) => {
    if (checked) {
      setOcasion(prev => [...prev, id])
    } else {
      setOcasion(prev => prev.filter(o => o !== id))
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    let imageUrl = product.image_path

    // If new image, upload
    if (imageFile) {
      const filePath = `public/${Date.now()}_${imageFile.name}`
      const { error: uploadError } = await supabase.storage
        .from('product-images')
        .upload(filePath, imageFile)

      if (uploadError) {
        console.error('Error subiendo imagen:', uploadError)
        alert('Error subiendo imagen: ' + uploadError.message)
        setLoading(false)
        return
      }

      const { data: urlData } = supabase.storage
        .from('product-images')
        .getPublicUrl(filePath)

      imageUrl = urlData.publicUrl
    }

    // Update product
    const updateData = {
      name,
      price: parseFloat(price),
      oldPrice: oldPrice ? parseFloat(oldPrice) : null,
      category_id: categoryId || null,
      contenido_id: contenido || null,
      envio_id: envio || null,
      is_featured: isFeatured,
      image_path: imageUrl,
      stock_quantity: stock ? parseInt(stock) : 0
    }

    const { error: updateError } = await supabase
      .from('products')
      .update(updateData)
      .eq('id', product.id)

    if (updateError) {
      console.error('Error actualizando producto:', updateError)
      alert('Error: ' + updateError.message)
      setLoading(false)
      return
    }

    // Update occasions: delete old, insert new
    await supabase
      .from('product_occasions')
      .delete()
      .eq('product_id', product.id)

    if (ocasion.length > 0) {
      const occasionsToInsert = ocasion.map(occasionId => ({
        product_id: product.id,
        occasion_id: occasionId
      }))

      const { error: occasionError } = await supabase
        .from('product_occasions')
        .insert(occasionsToInsert)

      if (occasionError) {
        console.error('Error guardando ocasiones:', occasionError)
        alert('Error guardando ocasiones: ' + occasionError.message)
        setLoading(false)
        return
      }
    }

    alert('¡Producto actualizado con éxito!')
    setLoading(false)
    onUpdate()
    onClose()
  }

  return (
    <>
      {/* Overlay */}
      <div className="fixed inset-0 bg-black/50 z-40" onClick={onClose}></div>

      {/* Modal */}
      <div className="fixed top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 max-w-3xl w-full bg-white rounded-lg shadow-xl z-50 max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex justify-between items-center p-6 border-b border-gray-200">
          <h2 className="text-xl font-bold text-gray-900">Editar Producto</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 text-2xl leading-none"
          >
            &times;
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-4">
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-1">Nombre del Producto *</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              className="w-full p-2 border border-gray-300 rounded-lg bg-gray-50 text-gray-900 focus:outline-none focus:ring-2 focus:ring-pink-500"
            />
          </div>

          <div className="md:col-span-2">
            <label htmlFor="image" className="block text-sm font-medium text-gray-700 mb-1">Nueva Imagen (opcional)</label>
            <input
              type="file"
              id="image"
              accept="image/png, image/jpeg"
              onChange={(e) => setImageFile(e.target.files?.[0] || null)}
              className="w-full p-2 border border-gray-300 rounded-lg bg-gray-50 text-gray-900 focus:outline-none focus:ring-2 focus:ring-pink-500"
            />
            <p className="text-sm text-gray-500 mt-1">Deja vacío para mantener la imagen actual.</p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Precio *</label>
            <input
              type="number"
              step="0.01"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              required
              className="w-full p-2 border border-gray-300 rounded-lg bg-gray-50 text-gray-900 focus:outline-none focus:ring-2 focus:ring-pink-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Precio Anterior (opcional)</label>
            <input
              type="number"
              step="0.01"
              value={oldPrice}
              onChange={(e) => setOldPrice(e.target.value)}
              className="w-full p-2 border border-gray-300 rounded-lg bg-gray-50 text-gray-900 focus:outline-none focus:ring-2 focus:ring-pink-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Categoría</label>
            <select
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value ? parseInt(e.target.value) : '')}
              className="w-full p-2 border border-gray-300 rounded-lg bg-gray-50 text-gray-900 focus:outline-none focus:ring-2 focus:ring-pink-500"
            >
              <option value="">Seleccionar</option>
              {categories.map(category => (
                <option key={category.id} value={category.id}>{category.name}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Cantidad en Stock</label>
            <input
              type="number"
              value={stock}
              onChange={(e) => setStock(e.target.value)}
              min="0"
              className="w-full p-2 border border-gray-300 rounded-lg bg-gray-50 text-gray-900 focus:outline-none focus:ring-2 focus:ring-pink-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Contenido</label>
            <select
              value={contenido}
              onChange={(e) => setContenido(e.target.value ? parseInt(e.target.value) : '')}
              className="w-full p-2 border border-gray-300 rounded-lg bg-gray-50 text-gray-900 focus:outline-none focus:ring-2 focus:ring-pink-500"
            >
              <option value="">Seleccionar</option>
              {contenidos.map(cont => (
                <option key={cont.id} value={cont.id}>{cont.name}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Envío</label>
            <select
              value={envio}
              onChange={(e) => setEnvio(e.target.value ? parseInt(e.target.value) : '')}
              className="w-full p-2 border border-gray-300 rounded-lg bg-gray-50 text-gray-900 focus:outline-none focus:ring-2 focus:ring-pink-500"
            >
              <option value="">Seleccionar</option>
              {envios.map(env => (
                <option key={env.id} value={env.id}>{env.name}</option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-1">Ocasión</label>
            <div className="space-y-2">
              {occasions.map(occ => (
                <label key={occ.id} className="flex items-center text-gray-700">
                  <input
                    type="checkbox"
                    checked={ocasion.includes(occ.id)}
                    onChange={(e) => handleOcasionChange(occ.id, e.target.checked)}
                    className="mr-2"
                  />
                  {occ.name}
                </label>
              ))}
            </div>
          </div>

          <div className="md:col-span-2">
            <label className="flex items-center text-gray-700">
              <input
                type="checkbox"
                checked={isFeatured}
                onChange={(e) => setIsFeatured(e.target.checked)}
                className="mr-2"
              />
              Mostrar en página de inicio
            </label>
          </div>

          {/* Footer */}
          <div className="md:col-span-2 flex justify-end space-x-3 pt-4 border-t border-gray-200">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-4 py-2 bg-pink-500 text-white rounded-lg hover:bg-pink-600 disabled:opacity-50"
            >
              {loading ? 'Guardando...' : 'Guardar Cambios'}
            </button>
          </div>
        </form>
      </div>
    </>
  )
}