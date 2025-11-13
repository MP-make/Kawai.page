import Link from 'next/link';
import Image from 'next/image';

const Header = () => {
  return (
    <>
      {/* Barra de Anuncios (Utility Bar) */}
      <div className="bg-gray-900 text-white text-center py-1 text-sm">
        Envíos a todo Pisco
      </div>

      {/* Header Principal (Branding y Acciones) */}
      <header className="bg-white shadow-sm py-4 px-6">
        <div className="flex justify-between items-center max-w-7xl mx-auto">
          {/* Logo */}
          <div className="flex items-center">
            <Link href="/">
              <Image
                src="/img/Logo-Kawaii.png"
                alt="Decoraciones Kawaii"
                width={150}
                height={50}
                className="object-contain"
              />
            </Link>
          </div>

          {/* Barra de Búsqueda */}
          <div className="flex-1 max-w-md mx-8">
            <div className="relative">
              <input
                type="text"
                placeholder="Buscar productos..."
                className="w-full pl-4 pr-10 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-300"
              />
              <button className="absolute right-2 top-1/2 transform -translate-y-1/2">
                <svg
                  className="w-5 h-5 text-gray-500"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                  />
                </svg>
              </button>
            </div>
          </div>

          {/* Ícono del Carrito */}
          <div className="flex items-center">
            <button className="relative">
              <svg
                className="w-6 h-6 text-gray-700"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M3 3h2l.4 2M7 13h10l4-8H5.4m0 0L7 13m0 0l-1.1 5H19M7 13v8a2 2 0 002 2h10a2 2 0 002-2v-3"
                />
              </svg>
              {/* Badge para el total, por ahora vacío */}
              <span className="absolute -top-2 -right-2 bg-pink-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                0
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Barra de Categorías (Navegación de la Tienda) */}
      <nav className="bg-pink-50 py-2">
        <ul className="flex justify-center space-x-6 max-w-7xl mx-auto">
          <li>
            <Link href="#" className="text-gray-700 hover:text-pink-600 font-medium">
              Flores
            </Link>
          </li>
          <li>
            <Link href="#" className="text-gray-700 hover:text-pink-600 font-medium">
              Aniversario
            </Link>
          </li>
          <li>
            <Link href="#" className="text-gray-700 hover:text-pink-600 font-medium">
              Cumpleaños
            </Link>
          </li>
          <li>
            <Link href="#" className="text-gray-700 hover:text-pink-600 font-medium">
              Peluches y Globos
            </Link>
          </li>
          <li>
            <Link href="#" className="text-gray-700 hover:text-pink-600 font-medium">
              Corporativo
            </Link>
          </li>
          <li>
            <Link href="#" className="text-gray-700 hover:text-pink-600 font-medium">
              Decoración de Eventos
            </Link>
          </li>
        </ul>
      </nav>
    </>
  );
};

export default Header;