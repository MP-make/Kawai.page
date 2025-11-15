'use client'

import { useState, useEffect } from 'react'
import { createBrowserClient } from '@supabase/ssr'

interface Item {
  id: number
  name: string
  slug: string | null
}

interface UnifiedItem {
  id: number
  name: string
  slug: string | null
  tipo: string
  tableName: string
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

export default function ConfiguracionPage() {
  const [allItems, setAllItems] = useState<UnifiedItem[]>([])
  const [loading, setLoading] = useState(true)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [selectedType, setSelectedType] = useState('')
  const [newItemName, setNewItemName] = useState('')
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false)
  const [selectedDeleteType, setSelectedDeleteType] = useState('')
  const [selectedDeleteItem, setSelectedDeleteItem] = useState('')

  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  )

  useEffect(() => {
    fetchAll()
  }, [])

  const fetchAll = async () => {
    setLoading(true)
    const [catRes, occRes, envRes, contRes] = await Promise.all([
      supabase.from('categories').select('id, name, slug').order('name'),
      supabase.from('occasions').select('id, name, slug').order('name'),
      supabase.from('envios').select('id, name').order('name'),
      supabase.from('contenidos').select('id, name').order('name')
    ])

    const unifiedItems: UnifiedItem[] = [
      ...(catRes.data || []).map(item => ({ ...item, tipo: 'Categoría', tableName: 'categories' })),
      ...(occRes.data || []).map(item => ({ ...item, tipo: 'Ocasión', tableName: 'occasions' })),
      ...(envRes.data || []).map(item => ({ ...item, slug: null, tipo: 'Lugar de Envío', tableName: 'envios' })),
      ...(contRes.data || []).map(item => ({ ...item, slug: null, tipo: 'Contenido', tableName: 'contenidos' }))
    ]

    setAllItems(unifiedItems)
    setLoading(false)
  }

  const addItem = async (table: string, name: string) => {
    const trimmedName = name.trim()
    if (!trimmedName) {
      alert('Por favor, ingresa un nombre.')
      return
    }

    const slug = generateSlug(trimmedName)

    let insertData: { name: string; slug?: string }
    if (table === 'categories' || table === 'occasions') {
      insertData = { name: trimmedName, slug }
    } else {
      insertData = { name: trimmedName }
    }

    const { error } = await supabase.from(table).insert(insertData)

    if (error) {
      console.error(`Error adding to ${table}:`, error)
      alert(`Error: ${error.code === '23505' ? 'Ese nombre ya existe.' : error.message}`)
    } else {
      alert('¡Elemento creado con éxito!')
      setNewItemName('')
      setSelectedType('')
      setIsModalOpen(false)
      fetchAll()
    }
  }

  const deleteItem = async (table: string, id: number) => {
    if (!confirm('¿Estás seguro de que quieres borrar este elemento?')) return
    const { error } = await supabase
      .from(table)
      .delete()
      .eq('id', id)
    if (error) {
      console.error(`Error deleting from ${table}:`, error)
      alert(`Error deleting from ${table}: ${error.message}`)
    } else {
      fetchAll()
    }
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedType || !newItemName.trim()) {
      alert('Por favor, selecciona un tipo y ingresa un nombre.')
      return
    }
    addItem(selectedType, newItemName)
  }

  const handleDeleteSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedDeleteType || !selectedDeleteItem) {
      alert('Por favor, selecciona un tipo y un elemento.')
      return
    }
    deleteItem(selectedDeleteType, parseInt(selectedDeleteItem))
    setSelectedDeleteType('')
    setSelectedDeleteItem('')
    setIsDeleteModalOpen(false)
  }

  if (loading) {
    return <div className="text-gray-900 dark:text-white">Cargando configuración...</div>
  }

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Configuración</h2>
        <div className="flex space-x-4">
          <button
            onClick={() => setIsDeleteModalOpen(true)}
            className="bg-red-500 hover:bg-red-600 text-white py-2 px-4 rounded-lg font-medium"
          >
            Borrar
          </button>
          <button
            onClick={() => setIsModalOpen(true)}
            className="bg-pink-500 hover:bg-pink-600 text-white py-2 px-4 rounded-lg font-medium"
          >
            Añadir
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
          <h3 className="font-semibold text-lg text-gray-800 dark:text-gray-200 border-b pb-2">Categorías</h3>
          <ul className="mt-3 space-y-2">
            {allItems.filter(item => item.tipo === 'Categoría').map(item => (
              <li key={item.id} className="bg-white dark:bg-gray-600 p-2 rounded shadow-sm text-gray-700 dark:text-gray-300">
                {item.name}
              </li>
            ))}
          </ul>
        </div>

        <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
          <h3 className="font-semibold text-lg text-gray-800 dark:text-gray-200 border-b pb-2">Ocasiones</h3>
          <ul className="mt-3 space-y-2">
            {allItems.filter(item => item.tipo === 'Ocasión').map(item => (
              <li key={item.id} className="bg-white dark:bg-gray-600 p-2 rounded shadow-sm text-gray-700 dark:text-gray-300">
                {item.name}
              </li>
            ))}
          </ul>
        </div>

        <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
          <h3 className="font-semibold text-lg text-gray-800 dark:text-gray-200 border-b pb-2">Lugares de Envío</h3>
          <ul className="mt-3 space-y-2">
            {allItems.filter(item => item.tipo === 'Lugar de Envío').map(item => (
              <li key={item.id} className="bg-white dark:bg-gray-600 p-2 rounded shadow-sm text-gray-700 dark:text-gray-300">
                {item.name}
              </li>
            ))}
          </ul>
        </div>

        <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
          <h3 className="font-semibold text-lg text-gray-800 dark:text-gray-200 border-b pb-2">Contenidos</h3>
          <ul className="mt-3 space-y-2">
            {allItems.filter(item => item.tipo === 'Contenido').map(item => (
              <li key={item.id} className="bg-white dark:bg-gray-600 p-2 rounded shadow-sm text-gray-700 dark:text-gray-300">
                {item.name}
              </li>
            ))}
          </ul>
        </div>
      </div>

      {isModalOpen && (
        <>
          <div className="fixed inset-0 bg-black/50 z-40" />
          <div className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-white dark:bg-gray-800 rounded-lg shadow-xl z-50 p-6 w-full max-w-md">
            <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
              Añadir Nuevo Elemento
            </h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label htmlFor="itemType" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                  Tipo de Item
                </label>
                <select
                  id="itemType"
                  name="itemType"
                  value={selectedType}
                  onChange={(e) => setSelectedType(e.target.value)}
                  className="mt-1 block w-full rounded-md border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white shadow-sm"
                  required
                >
                  <option value="" disabled>Seleccionar un tipo...</option>
                  <option value="categories">Categoría</option>
                  <option value="occasions">Ocasión</option>
                  <option value="envios">Lugar de Envío</option>
                  <option value="contenidos">Contenido</option>
                </select>
              </div>
              <div>
                <label htmlFor="itemName" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                  Nombre
                </label>
                <input
                  type="text"
                  id="itemName"
                  value={newItemName}
                  onChange={(e) => setNewItemName(e.target.value)}
                  className="mt-1 block w-full rounded-md border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white shadow-sm"
                  placeholder="Ingresa el nombre"
                  required
                />
              </div>
              <div className="mt-6 flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm hover:bg-gray-50 dark:hover:bg-gray-600"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-sm font-medium text-white bg-pink-500 border border-transparent rounded-md shadow-sm hover:bg-pink-600"
                >
                  Agregar
                </button>
              </div>
            </form>
          </div>
        </>
      )}

      {isDeleteModalOpen && (
        <>
          <div className="fixed inset-0 bg-black/50 z-40" />
          <div className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-white dark:bg-gray-800 rounded-lg shadow-xl z-50 p-6 w-full max-w-md">
            <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
              Borrar Elemento
            </h3>
            <form onSubmit={handleDeleteSubmit} className="space-y-4">
              <div>
                <label htmlFor="deleteType" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                  Tipo de Item
                </label>
                <select
                  id="deleteType"
                  name="deleteType"
                  value={selectedDeleteType}
                  onChange={(e) => { setSelectedDeleteType(e.target.value); setSelectedDeleteItem(''); }}
                  className="mt-1 block w-full rounded-md border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white shadow-sm"
                  required
                >
                  <option value="">Seleccionar un tipo...</option>
                  <option value="categories">Categoría</option>
                  <option value="occasions">Ocasión</option>
                  <option value="envios">Lugar de Envío</option>
                  <option value="contenidos">Contenido</option>
                </select>
              </div>
              <div>
                <label htmlFor="deleteItem" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                  Elemento a Borrar
                </label>
                <select
                  id="deleteItem"
                  name="deleteItem"
                  value={selectedDeleteItem}
                  onChange={(e) => setSelectedDeleteItem(e.target.value)}
                  className="mt-1 block w-full rounded-md border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white shadow-sm"
                  required
                  disabled={!selectedDeleteType}
                >
                  <option value="">Seleccionar un elemento...</option>
                  {allItems.filter(item => item.tableName === selectedDeleteType).map(item => (
                    <option key={item.id} value={item.id}>{item.name}</option>
                  ))}
                </select>
              </div>
              <div className="mt-6 flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => setIsDeleteModalOpen(false)}
                  className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm hover:bg-gray-50 dark:hover:bg-gray-600"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-sm font-medium text-white bg-red-500 border border-transparent rounded-md shadow-sm hover:bg-red-600"
                >
                  Borrar
                </button>
              </div>
            </form>
          </div>
        </>
      )}
    </div>
  )
}