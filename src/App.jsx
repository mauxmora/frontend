import { BrowserRouter as Router, Routes, Route, Link, useLocation } from 'react-router-dom';
import { SignedIn, SignedOut, RedirectToSignIn, UserButton, useAuth, useOrganization, useOrganizationList } from '@clerk/clerk-react';
import { useEffect } from 'react';
import VehicleForm from './components/VehicleForm';
import Dashboard from './pages/Dashboard';
import { LayoutDashboard, PlusCircle, Car, Settings, Menu, BarChart3, Building2 } from 'lucide-react';
import { setClerkTokenGetter } from './lib/api';

// Registers the Clerk getToken function globally so api.js can use it
const ClerkTokenProvider = () => {
    const { getToken } = useAuth();
    useEffect(() => {
        setClerkTokenGetter(getToken);
    }, [getToken]);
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
            <Building2 size={14} className="text-indigo-600" />
            <span className="text-xs font-semibold text-indigo-800">{organization.name}</span>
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
                    <SidebarItem icon={LayoutDashboard} label="Dashboard" path="/" />
                    <SidebarItem icon={Car} label="Flota" path="/flota" />
                    <SidebarItem icon={PlusCircle} label="Nueva Unidad" path="/vehiculos/nuevo" />
                    <SidebarItem icon={BarChart3} label="Reportes" path="/reportes" />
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
                                    <Route path="/vehiculos/nuevo" element={<VehicleForm />} />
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