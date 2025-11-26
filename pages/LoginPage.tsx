
import React, { useState } from 'react';
import { Pizza, Eye, EyeOff, X, Mail, ArrowRight, CheckCircle, Database, Lock, ShieldAlert } from 'lucide-react';
import { useAppContext } from '../contexts/AppContext';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';

const ForgotPasswordModal: React.FC<{ onClose: () => void }> = ({ onClose }) => {
    const { recoverPassword } = useAppContext();
    const [email, setEmail] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [isSent, setIsSent] = useState(false);
    const [errorMessage, setErrorMessage] = useState<string | null>(null);
    const [tempPassword, setTempPassword] = useState<string | null>(null);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!email) return;
        
        setIsLoading(true);
        setErrorMessage(null);
        
        try {
            const tempPass = await recoverPassword(email);
            setTempPassword(tempPass);
            setIsSent(true);
        } catch (error: any) {
            setErrorMessage(error.message || "Error al intentar recuperar la contraseña.");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4" onClick={onClose}>
            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl w-full max-w-md p-8 relative border border-gray-100 dark:border-gray-700" onClick={(e) => e.stopPropagation()}>
                <button onClick={onClose} className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 transition-colors">
                    <X className="h-5 w-5" />
                </button>

                {!isSent ? (
                    <>
                        <div className="mb-8 text-center">
                            <div className="mx-auto flex items-center justify-center h-14 w-14 rounded-full bg-orange-100 dark:bg-orange-900/30 mb-4">
                                <Mail className="h-7 w-7 text-orange-600 dark:text-orange-400" />
                            </div>
                            <h3 className="text-xl font-bold text-gray-900 dark:text-white">Recuperar Contraseña</h3>
                            <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">
                                Ingresa tu correo electrónico y te enviaremos una contraseña temporal.
                            </p>
                        </div>
                        <form onSubmit={handleSubmit} className="space-y-5">
                            <Input
                                label="Email registrado"
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder="ejemplo@restaurante.com"
                                required
                                leftIcon={<Mail className="h-4 w-4" />}
                            />
                            
                            {errorMessage && (
                                <div className="p-3 bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-300 rounded-lg text-sm flex items-center gap-2">
                                    <ShieldAlert className="h-4 w-4 shrink-0" />
                                    {errorMessage}
                                </div>
                            )}

                            <Button
                                type="submit"
                                isLoading={isLoading}
                                className="w-full"
                                rightIcon={<ArrowRight className="h-4 w-4" />}
                            >
                                Generar Contraseña Temporal
                            </Button>
                        </form>
                    </>
                ) : (
                    <div className="text-center py-4">
                        <div className="mx-auto flex items-center justify-center h-14 w-14 rounded-full bg-green-100 dark:bg-green-900/30 mb-4 animate-bounce">
                            <CheckCircle className="h-7 w-7 text-green-600 dark:text-green-400" />
                        </div>
                        <h3 className="text-xl font-bold text-gray-900 dark:text-white">¡Contraseña Generada!</h3>
                        <p className="text-sm text-gray-500 dark:text-gray-400 mt-2 mb-6">
                            Usa la siguiente contraseña temporal para acceder:
                        </p>
                        
                        {tempPassword && (
                            <div className="bg-gray-100 dark:bg-gray-700 p-4 rounded-lg mb-8 border border-gray-300 dark:border-gray-600">
                                <p className="text-xs text-gray-500 dark:text-gray-400 uppercase font-bold mb-1 tracking-wider">Contraseña Temporal</p>
                                <p className="text-2xl font-mono font-bold text-gray-900 dark:text-white tracking-wider select-all">{tempPassword}</p>
                            </div>
                        )}

                        <Button
                            variant="secondary"
                            onClick={onClose}
                            className="w-full"
                        >
                            Volver al Login
                        </Button>
                    </div>
                )}
            </div>
        </div>
    );
};

const DatabaseSetupModal: React.FC<{ onClose: () => void }> = ({ onClose }) => {
    return (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4" onClick={onClose}>
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-2xl w-full max-w-md flex flex-col overflow-hidden" onClick={(e) => e.stopPropagation()}>
                <div className="p-5 border-b dark:border-gray-700 flex justify-between items-center bg-gray-50 dark:bg-gray-800">
                    <h3 className="font-bold text-lg text-gray-900 dark:text-white flex items-center gap-2">
                        <Database className="h-5 w-5 text-blue-600" /> Estado del Sistema
                    </h3>
                    <button onClick={onClose} className="p-2 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"><X className="h-5 w-5" /></button>
                </div>
                <div className="p-8 flex flex-col items-center text-center">
                    <div className="w-16 h-16 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center mb-4">
                        <CheckCircle className="h-8 w-8 text-green-600 dark:text-green-400" />
                    </div>
                    <h4 className="text-xl font-bold text-gray-900 dark:text-white mb-2">Conexión Establecida</h4>
                    <p className="text-gray-500 dark:text-gray-400 text-sm mb-6">
                        La aplicación está correctamente conectada a los servicios de base de datos.
                    </p>
                    
                    <div className="w-full bg-orange-50 dark:bg-orange-900/20 border border-orange-100 dark:border-orange-800 rounded-lg p-4 text-left">
                        <div className="flex items-start gap-3">
                            <Lock className="h-5 w-5 text-orange-600 dark:text-orange-400 mt-0.5" />
                            <div>
                                <p className="text-sm font-bold text-orange-800 dark:text-orange-300">Acceso Restringido</p>
                                <p className="text-xs text-orange-700 dark:text-orange-400 mt-1">
                                    La visualización de scripts SQL y la configuración avanzada de tablas están limitadas exclusivamente al rol de <strong>Super Admin</strong>.
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
                <div className="p-4 bg-gray-50 dark:bg-gray-800 border-t dark:border-gray-700 flex justify-end">
                     <Button onClick={onClose} variant="secondary" className="w-full">
                        Entendido
                    </Button>
                </div>
            </div>
        </div>
    );
};

export const LoginPage: React.FC = () => {
  const { login } = useAppContext();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [isForgotModalOpen, setIsForgotModalOpen] = useState(false);
  const [isDbSetupOpen, setIsDbSetupOpen] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError(null);
    if (!email || !password) return;
    setIsLoading(true);

    const success = await login(email, password);
    if (!success) {
        setLoginError("La contraseña no coincide o el usuario no existe.");
    }
    setIsLoading(false);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 dark:bg-gray-900 p-4 transition-colors duration-300">
      <div className="w-full max-w-md bg-white dark:bg-gray-800 rounded-3xl shadow-2xl overflow-hidden transform transition-all hover:scale-[1.01]">
        <div className="p-10">
            <div className="text-center mb-8">
                <div className="inline-flex justify-center items-center p-4 bg-orange-100 dark:bg-orange-900/30 rounded-full mb-4 shadow-inner">
                    <Pizza className="h-12 w-12 text-orange-600 dark:text-orange-500" />
                </div>
                <h1 className="text-4xl font-extrabold text-gray-900 dark:text-white tracking-tight">Restaurante Pro</h1>
                <p className="mt-2 text-gray-500 dark:text-gray-400">Gestión integral para tu negocio gastronómico</p>
                
                <button 
                    onClick={() => setIsDbSetupOpen(true)}
                    className="mt-4 inline-flex items-center gap-2 px-3 py-1 bg-blue-50 hover:bg-blue-100 dark:bg-blue-900/20 dark:hover:bg-blue-900/40 border border-blue-200 dark:border-blue-800 text-blue-700 dark:text-blue-300 rounded-full text-xs font-semibold transition-colors"
                >
                    <Database className="h-3 w-3" /> Estado DB: Conectado
                </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
            <Input
                id="email"
                name="email"
                type="email"
                label="Correo Electrónico"
                placeholder="admin@restaurante.com"
                value={email}
                onChange={(e) => { setEmail(e.target.value); setLoginError(null); }}
                disabled={isLoading}
                leftIcon={<Mail className="h-4 w-4" />}
                required
            />

            <div>
                <Input
                    id="password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    label="Contraseña"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => { setPassword(e.target.value); setLoginError(null); }}
                    disabled={isLoading}
                    leftIcon={<Lock className="h-4 w-4" />}
                    rightElement={
                        <button
                            type="button"
                            onClick={() => setShowPassword(!showPassword)}
                            className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 focus:outline-none transition-colors"
                            tabIndex={-1}
                        >
                            {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </button>
                    }
                    required
                />
                <div className="flex justify-end mt-2">
                    <button 
                        type="button" 
                        onClick={() => setIsForgotModalOpen(true)}
                        className="text-xs font-medium text-orange-600 hover:text-orange-500 hover:underline transition-colors"
                    >
                        ¿Olvidaste tu contraseña?
                    </button>
                </div>
            </div>

            {loginError && (
                <div className="flex items-center p-4 text-sm text-red-800 border border-red-200 rounded-xl bg-red-50 dark:bg-red-900/20 dark:text-red-300 dark:border-red-800/50 animate-fade-in-down" role="alert">
                    <ShieldAlert className="flex-shrink-0 inline w-5 h-5 mr-3" />
                    <span className="font-medium">Error:</span>&nbsp;{loginError}
                </div>
            )}

            <Button
                type="submit"
                className="w-full py-3.5 text-base shadow-lg hover:shadow-orange-500/30"
                isLoading={isLoading}
                size="lg"
                rightIcon={!isLoading && <ArrowRight className="h-5 w-5" />}
            >
                Iniciar Sesión
            </Button>
            </form>
        </div>
        
        <div className="bg-gray-50 dark:bg-gray-700/30 p-4 text-center border-t border-gray-100 dark:border-gray-700">
            <p className="text-xs text-gray-500 dark:text-gray-400">
                &copy; {new Date().getFullYear()} Restaurante Pro 2.0. Todos los derechos reservados.
            </p>
        </div>
      </div>
      
      {isForgotModalOpen && <ForgotPasswordModal onClose={() => setIsForgotModalOpen(false)} />}
      {isDbSetupOpen && <DatabaseSetupModal onClose={() => setIsDbSetupOpen(false)} />}
    </div>
  );
};
