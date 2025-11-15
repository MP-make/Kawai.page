'use client'

import { useState, useEffect } from 'react'
import { createBrowserClient } from '@supabase/ssr'

interface Category {
  id: number
  name: string
  slug: string
}

// Función de ayuda para crear el slug
function generateSlug(text: string): string {
  return text
    .toLowerCase()
    .replace(/\s+/g, '-')       // Reemplaza espacios con -
    .replace(/[^\w\-]+/g, '')   // Elimina caracteres no válidos
    .replace(/\-\-+/g, '-')     // Reemplaza múltiples - con uno solo
    .replace(/^-+/, '')        // Quita - del inicio
    .replace(/-+$/, '');       // Quita - del final
}

export default function CategoriasPage() {
  const [categories, setCategories] = useState<Category[]>([])
  const [newCategoryName, setNewCategoryName] = useState('')
  const [loading, setLoading] = useState(true)

  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  )

  useEffect(() => {
    fetchCategories()
  }, [])

  const fetchCategories = async () => {
    setLoading(true)
    const { data, error } = await supabase
      .from('categories')
      .select('*')
      .order('name')
    if (error) {
      console.error('Error fetching categories:', error)
    } else {
      setCategories(data || [])
    }
    setLoading(false)
  }

  const handleAddCategory = async (e: React.FormEvent) => {
    e.preventDefault()
    const name = newCategoryName.trim()
    if (!name) {
      alert('Por favor, ingresa un nombre.')
      return
    }

    const slug = generateSlug(name)

    // --- ¡AÑADE ESTE LOG DE DEPURACIÓN! ---
    console.log('--- DEBUG: Intentando insertar ---')
    console.log('Nombre (name):', name)
    console.log('Slug (slug):', slug)
    // --- FIN DEL LOG ---

    const { error } = await supabase
      .from('categories')
      .insert({
        name: name,
        slug: slug
      })

    if (error) {
      console.error('Error creando categoría:', error)
      alert('Error: ' + (error.code === '23505' ? 'Ese nombre ya existe.' : error.message))
    } else {
      alert('¡Categoría creada con éxito!')
      setNewCategoryName('')
      fetchCategories()
    }
  }

  const handleDeleteCategory = async (id: number) => {
    if (!confirm('¿Estás seguro de que quieres borrar esta categoría?')) return

    const { error } = await supabase
      .from('categories')
      .delete()
      .match({ id })

    if (error) {
      console.error('Error deleting category:', error)
      alert('Error deleting category: ' + error.message)
    } else {
      fetchCategories()
    }
  }

  if (loading) {
    return <div className="text-white">Cargando...</div>
  }

  return (
    <div className="bg-gray-800 p-6 rounded-lg shadow-md">
      <h2 className="text-2xl font-bold text-white mb-6">Gestionar Categorías</h2>

      {/* Formulario para añadir categoría */}
      <form onSubmit={handleAddCategory} className="mb-8">
        <div className="flex gap-4">
          <input
            type="text"
            value={newCategoryName}
            onChange={(e) => setNewCategoryName(e.target.value)}
            placeholder="Nombre de la Categoría"
            className="flex-1 p-2 border border-gray-600 rounded-lg bg-gray-700 text-white focus:outline-none focus:ring-2 focus:ring-pink-500"
            required
          />
          <button
            type="submit"
            className="bg-pink-500 hover:bg-pink-600 text-white py-2 px-4 rounded-lg font-medium"
          >
            Añadir Categoría
          </button>
        </div>
      </form>

      {/* Tabla de categorías existentes */}
      <div className="overflow-x-auto">
        <table className="w-full text-white">
          <thead>
            <tr className="border-b border-gray-600">
              <th className="text-left py-2">ID</th>
              <th className="text-left py-2">Nombre</th>
              <th className="text-left py-2">Slug</th>
              <th className="text-left py-2">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {categories.map((category) => (
              <tr key={category.id} className="border-b border-gray-700">
                <td className="py-2">{category.id}</td>
                <td className="py-2">{category.name}</td>
                <td className="py-2">{category.slug}</td>
                <td className="py-2">
                  <button
                    onClick={() => handleDeleteCategory(category.id)}
                    className="bg-red-500 hover:bg-red-600 text-white py-1 px-3 rounded-lg text-sm"
                  >
                    Borrar
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}