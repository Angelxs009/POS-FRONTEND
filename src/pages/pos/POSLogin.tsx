import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { LogIn, ShoppingCart } from 'lucide-react';
import toast from 'react-hot-toast';
import { login, setAuthData, isCajero } from '../../services/api/authService';

export const POSLogin: React.FC = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    usuario: '',
    password: '',
  });
  const [loading, setLoading] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.usuario || !formData.password) {
      toast.error('Por favor ingrese usuario y contraseña');
      return;
    }

    setLoading(true);
    try {
      const response = await login(formData.usuario, formData.password);

      if (response.status === 'success' && response.data) {
        const { token, usuario } = response.data;

        // Verificar que sea cajero
        if (usuario.rol !== 'CAJERO') {
          toast.error('Solo los cajeros pueden acceder al POS');
          setLoading(false);
          return;
        }

        // Guardar datos de autenticación
        setAuthData(token, usuario);

        toast.success(`Bienvenido ${usuario.nombre}!`);
        navigate('/pos');
      } else {
        toast.error(response.message || 'Credenciales inválidas');
      }
    } catch (error: any) {
      toast.error(error.message || 'Error al iniciar sesión');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-600 via-primary-700 to-accent-700 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden">
        {/* Header decorativo */}
        <div className="bg-gradient-to-r from-primary-600 to-primary-700 px-8 py-6 text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-white rounded-full mb-3">
            <ShoppingCart className="w-8 h-8 text-primary-600" />
          </div>
          <h1 className="text-2xl font-bold text-white">BARBOX SUPERMERCADO</h1>
          <p className="text-primary-100 mt-1 text-sm">Sistema de Punto de Venta</p>
        </div>

        {/* Formulario */}
        <div className="p-8">
          <div className="text-center mb-6">
            <h2 className="text-xl font-bold text-gray-900">Iniciar Sesión</h2>
            <p className="text-sm text-gray-600 mt-1">Ingresa tus credenciales para continuar</p>
          </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label htmlFor="usuario" className="block text-sm font-semibold text-gray-700 mb-2">
              Usuario
            </label>
            <input
              id="usuario"
              name="usuario"
              type="text"
              value={formData.usuario}
              onChange={handleChange}
              placeholder="Ingrese su usuario"
              className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-200 transition-all"
              disabled={loading}
              autoFocus
            />
          </div>

          <div>
            <label htmlFor="password" className="block text-sm font-semibold text-gray-700 mb-2">
              Contraseña
            </label>
            <input
              id="password"
              name="password"
              type="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="Ingrese su contraseña"
              className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-200 transition-all"
              disabled={loading}
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full px-4 py-4 bg-gradient-to-r from-emerald-600 via-emerald-700 to-emerald-800 text-white rounded-lg hover:from-emerald-700 hover:to-emerald-900 font-black text-lg shadow-xl hover:shadow-2xl transition-all transform hover:scale-105 disabled:opacity-50 disabled:transform-none disabled:cursor-not-allowed flex items-center justify-center gap-2 border-2 border-emerald-500"
          >
            {loading ? (
              <>
                <div className="w-6 h-6 border-3 border-white border-t-transparent rounded-full animate-spin"></div>
                Iniciando sesión...
              </>
            ) : (
              <>
                <LogIn className="w-6 h-6" />
                🚀 INICIAR SESIÓN
              </>
            )}
          </button>
        </form>

        <div className="mt-6 p-4 bg-primary-50 border border-primary-100 rounded-lg">
          <p className="text-sm text-primary-800 font-semibold mb-2">💡 Usuarios de prueba:</p>
          <ul className="text-sm text-primary-700 space-y-1">
            <li>• Usuario: <code className="bg-primary-100 px-2 py-0.5 rounded font-mono">cajero01</code></li>
            <li>• Usuario: <code className="bg-primary-100 px-2 py-0.5 rounded font-mono">cajero02</code></li>
            <li>• Contraseña: <code className="bg-primary-100 px-2 py-0.5 rounded font-mono">123456</code></li>
          </ul>
        </div>

        <div className="mt-4 text-center text-xs text-gray-500">
          <p>Modo: {import.meta.env.VITE_USE_MOCK === 'true' ? '🎭 Mock (Demo)' : '🔗 Producción'}</p>
        </div>
        </div>
      </div>
    </div>
  );
};
