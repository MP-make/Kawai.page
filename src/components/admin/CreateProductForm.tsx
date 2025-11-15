'use client'

import { useState, useEffect } from 'react'
import { createBrowserClient } from '@supabase/ssr'

interface CreateProductFormProps {
  onClose: () => void
  onCreate: () => void
}

export default function CreateProductForm({ onClose, onCreate }: CreateProductFormProps) {
  const [name, setName] = useState('')
  const [price, setPrice] = useState('')
  const [oldPrice, setOldPrice] = useState('')
  const [ocasion, setOcasion] = useState<number[]>([])
  const [contenido, setContenido] = useState<number | ''>('')
  const [envio, setEnvio] = useState<number | ''>('')
  const [isFeatured, setIsFeatured] = useState(false)
  const [imageFile, setImageFile] = useState<File | null>(null)
  const [categories, setCategories] = useState<{id: number, name: string}[]>([])
  const [occasions, setOccasions] = useState<{id: number, name: string}[]>([])
  const [envios, setEnvios] = useState<{id: number, name: string}[]>([])
  const [contenidos, setContenidos] = useState<{id: number, name: string}[]>([])
  const [categoryId, setCategoryId] = useState<number | ''>('')
  const [stock, setStock] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [imagePreview, setImagePreview] = useState<string | null>(null)

  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  )

  useEffect(() => {
    const loadData = async () => {
      const { data: categoriesData, error: categoriesError } = await supabase
        .from('categories')
        .select('id, name')
      if (categoriesError) console.error('Error loading categories:', categoriesError)
      else setCategories(categoriesData || [])

      const { data: occasionsData, error: occasionsError } = await supabase
        .from('occasions')
        .select('id, name')
      if (occasionsError) console.error('Error loading occasions:', occasionsError)
      else setOccasions(occasionsData || [])

      const { data: enviosData, error: enviosError } = await supabase
        .from('envios')
        .select('id, name')
      if (enviosError) console.error('Error loading envios:', enviosError)
      else setEnvios(enviosData || [])

      const { data: contenidosData, error: contenidosError } = await supabase
        .from('contenidos')
        .select('id, name')
      if (contenidosError) console.error('Error loading contenidos:', contenidosError)
      else setContenidos(contenidosData || [])
    }
    loadData()
  }, [])

  const handleOcasionChange = (id: number, checked: boolean) => {
    if (checked) {
      setOcasion(prev => [...prev, id])
    } else {
      setOcasion(prev => prev.filter(o => o !== id))
    }
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null
    setImageFile(file)
    if (file) {
      const reader = new FileReader()
      reader.onload = () => setImagePreview(reader.result as string)
      reader.readAsDataURL(file)
    } else {
      setImagePreview(null)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (parseFloat(price) <= 0) {
      alert('El precio debe ser mayor a 0.')
      return
    }

    const file = imageFile
    if (!file) {
      alert('Por favor, selecciona una imagen.')
      return
    }

    setIsLoading(true)
    try {
      // 1. Subir la imagen
      const filePath = `public/${Date.now()}_${file.name}`
      const { error: uploadError } = await supabase.storage
        .from('product-images')
        .upload(filePath, file)

      if (uploadError) {
        console.error('Error subiendo imagen:', uploadError)
        alert('Error subiendo imagen: ' + uploadError.message)
        return
      }

      // 2. Obtener la URL pública
      const { data: urlData } = supabase.storage
        .from('product-images')
        .getPublicUrl(filePath)

      const imageUrl = urlData.publicUrl

      // 3. Guardar el producto en la base de datos
      const productDataToInsert = {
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

      console.log('--- DEBUG: Datos a insertar en products ---')
      console.log(productDataToInsert)

      const { data: productData, error: productError } = await supabase
        .from('products')
        .insert(productDataToInsert)
        .select('id')
        .single()

      if (productError) {
        console.error('Error guardando producto:', productError)
        alert('Error: ' + productError.message)
        return
      }

      const newProductId = productData.id

      // 4. Guardar las ocasiones en product_occasions
      if (ocasion.length > 0) {
        const occasionsToInsert = ocasion.map(occasionId => ({
          product_id: newProductId,
          occasion_id: occasionId
        }))

        const { error: occasionError } = await supabase
          .from('product_occasions')
          .insert(occasionsToInsert)

        if (occasionError) {
          console.error('Error guardando ocasiones:', occasionError)
          alert('Error guardando ocasiones: ' + occasionError.message)
          return
        }
      }

      alert('¡Producto y foto subidos con éxito!')
      console.log('Producto creado')
      onCreate()
      // Limpiar campos
      setName('')
      setPrice('')
      setOldPrice('')
      setCategoryId('')
      setOcasion([])
      setContenido('')
      setEnvio('')
      setIsFeatured(false)
      setImageFile(null)
      setImagePreview(null)
      setStock('')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <>
      {/* Overlay */}
      <div className="fixed inset-0 bg-black/50 z-40" onClick={onClose}></div>

      {/* Modal */}
      <div className="fixed top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 max-w-3xl w-full bg-white rounded-lg shadow-xl z-50 max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex justify-between items-center p-6 border-b border-gray-200">
          <h2 className="text-xl font-bold text-gray-900">Agregar Nuevo Producto</h2>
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
            <label htmlFor="image" className="block text-sm font-medium text-gray-700 mb-1">Imagen del Producto *</label>
            <input
              type="file"
              id="image"
              accept="image/png, image/jpeg"
              onChange={handleFileChange}
              className="w-full p-2 border border-gray-300 rounded-lg bg-gray-50 text-gray-900 focus:outline-none focus:ring-2 focus:ring-pink-500"
              required
            />
            {imagePreview && <img src={imagePreview} alt="Vista previa" className="mt-2 max-w-xs rounded-lg" />}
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
        </form>

        {/* Footer */}
        <div className="flex justify-end space-x-3 p-6 border-t border-gray-200">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300"
          >
            Cancelar
          </button>
          <button
            type="submit"
            onClick={handleSubmit}
            disabled={isLoading}
            className="px-4 py-2 bg-pink-500 text-white rounded-lg hover:bg-pink-600 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isLoading ? 'Guardando...' : 'Guardar Producto'}
          </button>
        </div>
      </div>
    </>
  )
}