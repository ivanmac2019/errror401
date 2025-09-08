import React, { useState, useEffect } from 'react';
import { 
  LogOut, 
  RefreshCw, 
  Shield, 
  User as UserIcon, 
  CheckCircle, 
  XCircle, 
  AlertTriangle 
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { UserTable } from './UserTable';
import { User } from '../types';
import { getUsers, validateToken, logout as authLogout } from '../services/authService';

export const Dashboard: React.FC = () => {
  const { user, token, logout } = useAuth();
  const [users, setUsers] = useState<User[]>([]);
  const [isLoadingUsers, setIsLoadingUsers] = useState(true);
  const [isValidatingToken, setIsValidatingToken] = useState(false);
  const [tokenStatus, setTokenStatus] = useState<{
    valid: boolean;
    message: string;
    lastChecked?: Date;
  } | null>(null);

  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = async () => {
    try {
      setIsLoadingUsers(true);
      const userData = await getUsers();
      setUsers(userData);
    } catch (error) {
      console.error('Error loading users:', error);
    } finally {
      setIsLoadingUsers(false);
    }
  };

  const handleValidateToken = async () => {
    if (!token) return;

    setIsValidatingToken(true);
    try {
      const validation = await validateToken(token);
      setTokenStatus({
        valid: validation.valid,
        message: validation.message,
        lastChecked: new Date()
      });

      if (validation.status === 401) {
        setTimeout(() => {
          handleLogout();
        }, 2000);
      }
    } catch (error) {
      setTokenStatus({
        valid: false,
        message: 'Error al validar token',
        lastChecked: new Date()
      });
    } finally {
      setIsValidatingToken(false);
    }
  };

  const handleLogout = async () => {
    try {
      await authLogout();
      logout();
    } catch (error) {
      console.error('Error during logout:', error);
      logout();
    }
  };

  const getTokenStatusIcon = () => {
    if (!tokenStatus) return null;
    
    if (tokenStatus.valid) {
      return <CheckCircle className="w-5 h-5 text-green-500" />;
    } else {
      return <XCircle className="w-5 h-5 text-red-500" />;
    }
  };

  const getTokenStatusColor = () => {
    if (!tokenStatus) return 'bg-gray-100 text-gray-800';
    return tokenStatus.valid ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800';
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center">
                <Shield className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-semibold text-gray-900">Panel de Administración</h1>
              </div>
            </div>

            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2 text-sm text-gray-600">
                <UserIcon className="w-4 h-4" />
                <span className="font-medium">{user?.username}</span>
              </div>
              <button
                onClick={handleLogout}
                className="flex items-center space-x-2 px-3 py-2 text-sm text-gray-700 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition duration-200"
              >
                <LogOut className="w-4 h-4" />
                <span>Cerrar Sesión</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Welcome Section */}
        <div className="mb-8">
          <div className="bg-blue-600 rounded-lg p-6 text-white">
            <h2 className="text-2xl font-bold mb-2">
              Bienvenido, {user?.username}!
            </h2>
            <p className="text-blue-100">
              Gestiona usuarios y valida la autenticación de tu aplicación
            </p>
          </div>
        </div>

        {/* Token Validation Section */}
        <div className="mb-8">
          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900 flex items-center">
                <Shield className="w-5 h-5 mr-2 text-blue-600" />
                Validación de Token
              </h3>
              <button
                onClick={handleValidateToken}
                disabled={isValidatingToken}
                className="flex items-center space-x-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-lg transition duration-200"
              >
                <RefreshCw className={`w-4 h-4 ${isValidatingToken ? 'animate-spin' : ''}`} />
                <span>{isValidatingToken ? 'Validando...' : 'Validar Token'}</span>
              </button>
            </div>

            {tokenStatus && (
              <div className={`p-4 rounded-lg flex items-center space-x-3 ${getTokenStatusColor()}`}>
                {getTokenStatusIcon()}
                <div className="flex-1">
                  <p className="font-medium">{tokenStatus.message}</p>
                  <p className="text-sm opacity-75 mt-1">
                    Última verificación: {tokenStatus.lastChecked?.toLocaleTimeString('es-ES')}
                  </p>
                  {!tokenStatus.valid && (
                    <div className="flex items-center space-x-1 mt-2 text-sm">
                      <AlertTriangle className="w-4 h-4" />
                      <span>Serás redirigido al login en unos segundos...</span>
                    </div>
                  )}
                </div>
              </div>
            )}

            <div className="mt-4 p-3 bg-yellow-50 rounded-lg border border-yellow-200">
              <p className="text-sm text-yellow-800">
                <strong>Nota:</strong> Los tokens en esta demo expiran en 2 minutos para simular la funcionalidad de validación.
              </p>
            </div>
          </div>
        </div>

        {/* Users Table */}
        <UserTable users={users} isLoading={isLoadingUsers} />
      </main>
    </div>
  );
};