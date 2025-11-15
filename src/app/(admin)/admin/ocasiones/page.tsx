'use client'

import { useState, useEffect } from 'react'
import { createBrowserClient } from '@supabase/ssr'

interface Occasion {
  id: number
  name: string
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

export default function OcasionesPage() {
  const [occasions, setOccasions] = useState<Occasion[]>([])
  const [newOccasionName, setNewOccasionName] = useState('')
  const [loading, setLoading] = useState(true)

  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  )

  useEffect(() => {
    fetchOccasions()
  }, [])

  const fetchOccasions = async () => {
    setLoading(true)
    const { data, error } = await supabase
      .from('occasions')
      .select('*')
      .order('name')
    if (error) {
      console.error('Error fetching occasions:', error)
    } else {
      setOccasions(data || [])
    }
    setLoading(false)
  }

  const handleAddOccasion = async (e: React.FormEvent) => {
    e.preventDefault()
    const name = newOccasionName.trim()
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
      .from('occasions')
      .insert({
        name: name,
        slug: slug
      })

    if (error) {
      console.error('Error creando ocasión:', error)
      alert('Error: ' + (error.code === '23505' ? 'Ese nombre ya existe.' : error.message))
    } else {
      alert('¡Ocasión creada con éxito!')
      setNewOccasionName('')
      fetchOccasions()
    }
  }

  const handleDeleteOccasion = async (id: number) => {
    if (!confirm('¿Estás seguro de que quieres borrar esta ocasión?')) return

    const { error } = await supabase
      .from('occasions')
      .delete()
      .match({ id })

    if (error) {
      console.error('Error deleting occasion:', error)
      alert('Error deleting occasion: ' + error.message)
    } else {
      fetchOccasions()
    }
  }

  if (loading) {
    return <div className="text-white">Cargando...</div>
  }

  return (
    <div className="bg-gray-800 p-6 rounded-lg shadow-md">
      <h2 className="text-2xl font-bold text-white mb-6">Gestionar Ocasiones</h2>

      {/* Formulario para añadir ocasión */}
      <form onSubmit={handleAddOccasion} className="mb-8">
        <div className="flex gap-4">
          <input
            type="text"
            value={newOccasionName}
            onChange={(e) => setNewOccasionName(e.target.value)}
            placeholder="Nombre de la Ocasión"
            className="flex-1 p-2 border border-gray-600 rounded-lg bg-gray-700 text-white focus:outline-none focus:ring-2 focus:ring-pink-500"
            required
          />
          <button
            type="submit"
            className="bg-pink-500 hover:bg-pink-600 text-white py-2 px-4 rounded-lg font-medium"
          >
            Añadir Ocasión
          </button>
        </div>
      </form>

      {/* Tabla de ocasiones existentes */}
      <div className="overflow-x-auto">
        <table className="w-full text-white">
          <thead>
            <tr className="border-b border-gray-600">
              <th className="text-left py-2">ID</th>
              <th className="text-left py-2">Nombre</th>
              <th className="text-left py-2">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {occasions.map((occasion) => (
              <tr key={occasion.id} className="border-b border-gray-700">
                <td className="py-2">{occasion.id}</td>
                <td className="py-2">{occasion.name}</td>
                <td className="py-2">
                  <button
                    onClick={() => handleDeleteOccasion(occasion.id)}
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