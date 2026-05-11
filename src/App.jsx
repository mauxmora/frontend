import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useLocation, Navigate } from 'react-router-dom';
import { SignedIn, SignedOut, RedirectToSignIn, UserButton, useAuth, useOrganization, useOrganizationList } from '@clerk/clerk-react';

import VehicleForm from './components/VehicleForm';
import Dashboard from './pages/Dashboard';
import OrganizationSettings from './pages/OrganizationSettings';
import { LayoutDashboard, PlusCircle, Car, Settings, Menu, BarChart3, Building2, Building, Wrench } from 'lucide-react';
import { Toaster } from 'react-hot-toast';
import { setClerkTokenGetter, setClerkOrgGetter } from './lib/api';

// Registers the Clerk getToken function globally so api.js can use it
const ClerkTokenProvider = () => {
    const { getToken, orgId } = useAuth();
    useEffect(() => {
        setClerkTokenGetter(getToken);
        setClerkOrgGetter(() => orgId);
    }, [getToken, orgId]);
    return null;
};

// Auto-activa la primera organización disponible si aún no hay ninguna activa
// Esto garantiza que org_id esté presente en el JWT
const OrgActivator = () => {
    const { userMemberships, setActive } = useOrganizationList({ userMemberships: true });
    const { orgId } = useAuth();

    useEffect(() => {
        if (!orgId && userMemberships?.data?.length > 0) {
            const firstOrg = userMemberships.data[0].organization;
            setActive({ organization: firstOrg.id });
        }
    }, [orgId, userMemberships, setActive]);

    return null;
};

// Muestra el nombre e ID de la organización activa en el header
const OrgBadge = () => {
    const { organization, isLoaded } = useOrganization();

    if (!isLoaded || !organization) {
        return (
            <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-amber-50 border border-amber-200">
                <Building2 size={14} className="text-amber-500" />
                <span className="text-xs font-medium text-amber-700">Sin organización</span>
            </div>
        );
    }

    return (
        <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-indigo-50 border border-indigo-200" title={organization.id}>
            {organization.imageUrl ? (
                <img src={organization.imageUrl} alt={organization.name} className="w-4 h-4 rounded-sm object-cover" />
            ) : (
                <Building2 size={14} className="text-indigo-600" />
            )}
            <span className="text-xs font-semibold text-indigo-800">{organization.name}</span>
        </div>
    );
};
// Wrapper protector de rutas según el Cargo Virtual
const RoleProtect = ({ allowedCargos, children }) => {
    const { membership, isLoaded } = useOrganization();
    
    if (!isLoaded) {
        return (
            <div className="flex h-[60vh] items-center justify-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
            </div>
        );
    }
    
    // Si no hay membership regresamos al index
    if (!membership) return <Navigate to="/" replace />;
    
    const cargo = membership.publicMetadata?.cargo;
    const isAdmin = membership.role === 'org:admin' || cargo === 'ADMIN';
    
    // Los admins globales siempre tienen acceso full bypass
    if (isAdmin) return children;
    
    // Verificamos si el cargo actual está dentro de los permitidos
    if (allowedCargos && allowedCargos.includes(cargo)) {
        return children;
    }
    
    // UI de Rechazo (No autorizado) si entra forzado por URL
    return (
        <div className="flex flex-col items-center justify-center h-[60vh] text-center border-2 border-dashed border-gray-200 rounded-xl bg-gray-50/50 p-8">
            <div className="w-16 h-16 bg-red-100 text-red-500 rounded-full flex items-center justify-center mb-4 shadow-sm">
                <span className="text-2xl font-bold">!</span>
            </div>
            <h2 className="text-2xl font-bold text-gray-800 mb-2">Acceso Restringido</h2>
            <p className="text-gray-500 max-w-md mx-auto mb-6">Tu cargo actual ({cargo || 'Ninguno'}) no cuenta con los permisos necesarios para ver o utilizar esta función.</p>
            <Link to="/" className="bg-indigo-600 outline-none text-white px-6 py-2 rounded-lg font-medium hover:bg-indigo-700 transition-colors">
                Volver al Dashboard
            </Link>
        </div>
    );
};

const SidebarItem = ({ icon: Icon, label, path }) => {
    const location = useLocation();
    const isActive = location.pathname === path;

    return (
        <Link to={path} className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 ${isActive
            ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-200'
            : 'text-gray-500 hover:bg-gray-100 hover:text-gray-900'
            }`}>
            <Icon size={20} />
            <span className="font-medium">{label}</span>
        </Link>
    );
};

const Layout = ({ children }) => {
    // Verificar rol de admin y cargo para condicionar opciones en el Sidebar
    const { membership } = useOrganization();
    const isAdmin = membership?.role === 'org:admin' || membership?.publicMetadata?.cargo === 'ADMIN';
    const cargo = membership?.publicMetadata?.cargo;

    return (
        <div className="flex h-screen bg-gray-50/50">
            {/* Sidebar */}
            <aside className="w-64 bg-white border-r border-gray-200 flex flex-col hidden md:flex">
                <div className="p-6 border-b border-gray-100">
                    <div className="flex items-center gap-2">
                        <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white font-bold shadow-lg shadow-indigo-100">FM</div>
                        <span className="text-xl font-bold bg-gradient-to-r from-gray-900 to-gray-600 bg-clip-text text-transparent italic">FleetMaster</span>
                    </div>
                </div>

                <nav className="flex-1 p-4 space-y-2 mt-4">
                    <div className="px-4 py-2 mt-2 text-xs font-semibold text-gray-400 uppercase tracking-wider">Sección Operativa</div>
                    <SidebarItem icon={LayoutDashboard} label="Dashboard" path="/" />
                    <SidebarItem icon={Car} label="Flota" path="/flota" />
                    {/* Operadores y administradores pueden añadir nueva unidad */}
                    {(isAdmin || cargo === 'OPERADOR') && (
                        <SidebarItem icon={PlusCircle} label="Nueva Unidad" path="/vehiculos/nuevo" />
                    )}
                    <SidebarItem icon={BarChart3} label="Reportes" path="/reportes" />
                    
                    {/* Taller/Mantenimiento visible para ADMIN y MECANICO */}
                    {(isAdmin || cargo === 'MECANICO') && (
                        <SidebarItem icon={Wrench} label="Taller / Mantenimiento" path="/taller" />
                    )}
                    
                    {isAdmin && (
                        <>
                            <div className="px-4 py-2 mt-6 text-xs font-semibold text-gray-400 uppercase tracking-wider">Sección de Administración</div>
                            <SidebarItem icon={Building} label="Configuración de Empresa" path="/admin/empresa" />
                        </>
                    )}
                    <SidebarItem icon={Settings} label="Configuración" path="/config" />
                </nav>
            </aside>

            {/* Main Content */}
            <main className="flex-1 overflow-y-auto">
                <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-8 sticky top-0 z-10">
                    <div className="md:hidden">
                        <Menu className="text-gray-500" />
                    </div>
                    <div className="flex items-center gap-4 ml-auto">
                        {/* Organización activa */}
                        <OrgBadge />
                        {/* Clerk UserButton replaces the static avatar */}
                        <UserButton
                            appearance={{
                                elements: {
                                    avatarBox: 'w-10 h-10',
                                }
                            }}
                            showName={true}
                        />
                    </div>
                </header>

                <div className="p-8 max-w-7xl mx-auto">
                    {children}
                </div>
            </main>
        </div>
    );
};

function App() {
    return (
        <Router>
            <Toaster position="top-right" />
            <Routes>
                {/* All protected routes */}
                <Route path="/*" element={
                    <>
                        <SignedIn>
                            <ClerkTokenProvider />
                            <OrgActivator />
                            <Layout>
                                <Routes>
                                    <Route path="/" element={<Dashboard />} />
                                    <Route path="/vehiculos/nuevo" element={
                                        <RoleProtect allowedCargos={['OPERADOR']}>
                                            <VehicleForm />
                                        </RoleProtect>
                                    } />
                                    <Route path="/admin/empresa" element={
                                        <RoleProtect allowedCargos={[]}>
                                            <OrganizationSettings />
                                        </RoleProtect>
                                    } />
                                    {/* Add more routes as needed */}
                                </Routes>
                            </Layout>
                        </SignedIn>
                        <SignedOut>
                            <RedirectToSignIn />
                        </SignedOut>
                    </>
                } />
            </Routes>
        </Router>
    );
}

export default App;