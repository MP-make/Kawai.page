'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { createBrowserClient } from '@supabase/ssr'

export default function AdminPage() {
  const [totalProductos, setTotalProductos] = useState(0)
  const [productosDestacados, setProductosDestacados] = useState(0)
  const [pedidosPendientes, setPedidosPendientes] = useState(0)
  const [loading, setLoading] = useState(true)
  const router = useRouter()

  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  )

  useEffect(() => {
    const checkAuth = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      
      if (!user) {
        router.push('/login')
        return
      }

      fetchStats()
    }

    checkAuth()
  }, [])

  const fetchStats = async () => {
    // Total productos
    const { count: totalCount, error: totalError } = await supabase
      .from('products')
      .select('*', { count: 'exact', head: true })

    if (totalError) {
      console.error('Error fetching total products:', totalError)
    } else {
      setTotalProductos(totalCount || 0)
    }

    // Productos destacados
    const { count: featuredCount, error: featuredError } = await supabase
      .from('products')
      .select('*', { count: 'exact', head: true })
      .eq('is_featured', true)

    if (featuredError) {
      console.error('Error fetching featured products:', featuredError)
    } else {
      setProductosDestacados(featuredCount || 0)
    }

    // Pedidos pendientes (assuming orders table exists with status 'pending')
    const { count: pendingCount, error: pendingError } = await supabase
      .from('orders')
      .select('*', { count: 'exact', head: true })
      .eq('status', 'pending')

    if (pendingError) {
      console.error('Error fetching pending orders:', pendingError)
      // If no orders table, set to 0
      setPedidosPendientes(0)
    } else {
      setPedidosPendientes(pendingCount || 0)
    }

    setLoading(false)
  }

  if (loading) {
    return <div className="text-white">Cargando dashboard...</div>
  }

  return (
    <div>
      <h2 className="text-2xl font-bold text-white mb-6">Dashboard</h2>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-gray-800 p-6 rounded-lg shadow-md">
          <h3 className="text-sm font-medium text-gray-400">Total Productos</h3>
          <p className="text-3xl font-bold text-white">{totalProductos}</p>
        </div>
        <div className="bg-gray-800 p-6 rounded-lg shadow-md">
          <h3 className="text-sm font-medium text-gray-400">Productos Destacados</h3>
          <p className="text-3xl font-bold text-white">{productosDestacados}</p>
        </div>
        <div className="bg-gray-800 p-6 rounded-lg shadow-md">
          <h3 className="text-sm font-medium text-gray-400">Pedidos Pendientes</h3>
          <p className="text-3xl font-bold text-white">{pedidosPendientes}</p>
        </div>
      </div>
    </div>
  )
}