import React, { useState } from 'react';
import { useOrganization } from '@clerk/clerk-react';
import toast from 'react-hot-toast';
import api from '../lib/api';
import { Navigate } from 'react-router-dom';

const CARGOS = ['ADMIN', 'OPERADOR', 'MECANICO', 'CHOFER'];

export default function OrganizationSettings() {
    const { organization, membership, memberships, invitations, isLoaded } = useOrganization({
        memberships: {
            pageSize: 50,
        },
        invitations: {
            pageSize: 50,
        }
    });

    const [inviteEmail, setInviteEmail] = useState('');
    const [inviteRole, setInviteRole] = useState('org:member');
    const [isInviting, setIsInviting] = useState(false);

    const [updatingUserId, setUpdatingUserId] = useState(null);
    const cargo = membership?.publicMetadata?.cargo;
    const isAdmin = membership?.role === 'org:admin' || cargo === 'ADMIN';

    React.useEffect(() => {
        if (isLoaded && membership && !isAdmin) {
            toast.error('Acceso Denegado. Se requiere rol de Administrador.', { id: 'unauthorized' });
        }
    }, [isLoaded, membership, isAdmin]);

    if (isLoaded && membership && !isAdmin) {
        return <Navigate to="/" replace />;
    }

    if (!isLoaded || !memberships?.data) {
        return (
            <div className="flex h-64 items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
            </div>
        );
    }

    const handleCargoChange = async (userId, newCargo) => {
        setUpdatingUserId(userId);
        const toastId = toast.loading(`Actualizando cargo a ${newCargo}...`);
        
        try {
            await api.patch(`/organizations/members/${userId}/metadata`, {
                cargo: newCargo
            });
            
            // Refrescar los datos para ver reflejado el cambio
            // Forzamos un re-fetch del objeto membership actual si el usuario se actualiza a sí mismo,
            // o simplemente recargamos la lista de membresías para la UI.
            if (memberships.revalidate) {
                await memberships.revalidate();
            }
            
            const currentUserObj = membership?.publicUserData || membership?.publicUser || {};
            const currentUserId = currentUserObj.userId || currentUserObj.id;
            
            if (membership.publicMetadata?.cargo !== newCargo && currentUserId === userId) {
                // Si el usuario actualizó su propio metadata, forzamos recarga de la org:
                if (organization.reload) {
                   await organization.reload();
                }
            }
            
            toast.success('Cargo actualizado exitosamente', { id: toastId });
        } catch (error) {
            console.error('Error al actualizar cargo:', error);
            const errMsg = error.response?.data?.message || 'Ocurrió un error al actualizar';
            toast.error(`Error: ${errMsg}`, { id: toastId });
        } finally {
            setUpdatingUserId(null);
        }
    };

    const handleInvite = async (e) => {
        e.preventDefault();
        if (!inviteEmail) return;
        setIsInviting(true);
        const tId = toast.loading('Enviando invitación...');
        try {
            await organization.inviteMember({ emailAddress: inviteEmail, role: inviteRole });
            toast.success(`Invitación enviada a ${inviteEmail}`, { id: tId });
            setInviteEmail('');
            if (invitations?.revalidate) await invitations.revalidate();
        } catch (error) {
            console.error('Error al invitar:', error);
            toast.error(`Error: ${error.errors?.[0]?.message || 'No se pudo enviar la invitación'}`, { id: tId });
        } finally {
            setIsInviting(false);
        }
    };

    const handleRevokeInvitation = async (invitation) => {
        const tId = toast.loading('Revocando...');
        try {
            await invitation.revoke();
            toast.success('Invitación revocada', { id: tId });
            if (invitations?.revalidate) await invitations.revalidate();
        } catch (error) {
            console.error('Error al revocar:', error);
            toast.error(`Error: ${error.errors?.[0]?.message || 'No se pudo revocar'}`, { id: tId });
        }
    };

    const handleRemoveMember = async (memberToRem) => {
        const userObj = memberToRem.publicUserData || memberToRem.publicUser || {};
        const identifier = userObj.identifier || userObj.firstName || 'este usuario';
        
        if (!window.confirm(`¿Estás seguro de que deseas eliminar permanentemente a ${identifier} de la organización?\n\nPerderá acceso de inmediato a la plataforma.`)) {
            return;
        }
        
        const tId = toast.loading('Eliminando miembro...');
        try {
            await memberToRem.destroy();
            toast.success('Miembro eliminado exitosamente', { id: tId });
            if (memberships?.revalidate) await memberships.revalidate();
        } catch (error) {
            console.error('Error al eliminar:', error);
            toast.error(`Error: ${error.errors?.[0]?.message || 'No se pudo eliminar al usuario'}`, { id: tId });
        }
    };

    return (
        <div className="flex flex-col gap-8 max-w-5xl mx-auto">
            <div>
                <h1 className="text-3xl font-bold tracking-tight text-gray-900">Configuración de la Organización</h1>
                <p className="text-gray-500 mt-2">Administra los detalles de tu organización, establece roles virtuales (cargos) y visualiza miembros.</p>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                <div className="px-6 py-5 border-b border-gray-200">
                    <h2 className="text-lg font-semibold text-gray-900">Gestión de Usuarios</h2>
                    <p className="text-sm text-gray-500 mt-1">Asigna un cargo específico a cada miembro de tu equipo.</p>
                </div>
                
                <div className="divide-y divide-gray-200">
                    {memberships.data.map((mem) => {
                        const { publicUserData, publicMetadata, role } = mem;
                        // En versiones anteriores era publicUser, en v5+ es publicUserData
                        const userObj = publicUserData || mem.publicUser || {};
                        const userId = userObj.userId || userObj.id || 'unknown';
                        const currentUserCargo = publicMetadata?.cargo || '';
                        
                        return (
                            <div key={userId} className="p-6 flex items-center justify-between hover:bg-gray-50/50 transition-colors">
                                <div className="flex items-center gap-4">
                                    <div className="flex-shrink-0">
                                        {userObj.imageUrl ? (
                                            <img src={userObj.imageUrl} className="h-12 w-12 rounded-full border border-gray-200 object-cover" alt="" />
                                        ) : (
                                            <div className="h-12 w-12 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700 font-bold">
                                                {userObj.firstName?.charAt(0) || userObj.identifier?.charAt(0) || '?'}
                                            </div>
                                        )}
                                    </div>
                                    <div>
                                        <h3 className="text-sm font-semibold text-gray-900">
                                            {userObj.firstName} {userObj.lastName} 
                                            {membership?.publicUserData?.userId === userId && (
                                                <span className="ml-2 inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-indigo-100 text-indigo-800">Tú</span>
                                            )}
                                        </h3>
                                        <p className="text-sm text-gray-500">{userObj.identifier}</p>
                                        <div className="mt-1 text-xs text-gray-400">Rol Clerk: {role}</div>
                                    </div>
                                </div>
                                
                                <div className="flex flex-col items-end gap-2 text-right">
                                    <label className="text-xs font-semibold text-gray-500 uppercase">Cargo Virtual</label>
                                    <div className="relative">
                                        <select
                                            disabled={updatingUserId === userId}
                                            value={currentUserCargo}
                                            onChange={(e) => handleCargoChange(userId, e.target.value)}
                                            className={`block w-40 rounded-md border-gray-300 py-2 pl-3 pr-10 text-sm focus:border-indigo-500 focus:outline-none focus:ring-indigo-500 sm:text-sm
                                                ${updatingUserId === userId ? 'opacity-50 bg-gray-100 cursor-not-allowed' : 'bg-white border hover:border-indigo-400'}
                                            `}
                                        >
                                            <option value="" disabled>Seleccionar...</option>
                                            {CARGOS.map((c) => (
                                                <option key={c} value={c}>{c}</option>
                                            ))}
                                        </select>
                                        
                                        {updatingUserId === userId && (
                                            <div className="absolute right-[-24px] top-1/2 -translate-y-1/2">
                                                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-indigo-600"></div>
                                            </div>
                                        )}
                                    </div>
                                    
                                    {membership?.publicUserData?.userId !== userId && (
                                        <button
                                            onClick={() => handleRemoveMember(mem)}
                                            className="text-xs text-red-600 hover:text-red-800 transition-colors mt-1 font-medium bg-red-50 hover:bg-red-100 px-2 py-1 rounded"
                                        >
                                            Remover miembro
                                        </button>
                                    )}
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>

            {/* Sección de Invitaciones */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                <div className="px-6 py-5 border-b border-gray-200">
                    <h2 className="text-lg font-semibold text-gray-900">Invitar Miembros</h2>
                    <p className="text-sm text-gray-500 mt-1">Envía una invitación por correo electrónico para unirse a tu organización.</p>
                </div>
                
                <div className="p-6">
                    <form onSubmit={handleInvite} className="flex flex-col sm:flex-row gap-4 sm:items-end">
                        <div className="flex-1">
                            <label className="block text-sm font-medium text-gray-700 mb-1">Correo Electrónico</label>
                            <input 
                                type="email" 
                                required
                                value={inviteEmail}
                                onChange={(e) => setInviteEmail(e.target.value)}
                                className="block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm p-2 border"
                                placeholder="colegas@flota.com"
                            />
                        </div>
                        <div className="w-full sm:w-48">
                            <label className="block text-sm font-medium text-gray-700 mb-1">Rol Base (Clerk)</label>
                            <select 
                                value={inviteRole}
                                onChange={(e) => setInviteRole(e.target.value)}
                                className="block w-full rounded-md border-gray-300 bg-white shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm p-2 border"
                            >
                                <option value="org:member">Miembro (Member)</option>
                                <option value="org:admin">Administrador (Admin)</option>
                            </select>
                        </div>
                        <button 
                            type="submit" 
                            disabled={isInviting || !inviteEmail}
                            className="bg-indigo-600 text-white px-6 py-2 rounded-md font-medium hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 disabled:opacity-50 transition-colors h-[38px] sm:h-auto"
                        >
                            {isInviting ? 'Enviando...' : 'Invitar'}
                        </button>
                    </form>
                </div>

                {/* Lista de Invitaciones pendientes */}
                {invitations?.data && invitations.data.length > 0 && (
                    <div className="border-t border-gray-200">
                        <div className="px-6 py-3 bg-gray-50 border-b border-gray-200">
                            <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Invitaciones Pendientes ({invitations.data.length})</h3>
                        </div>
                        <ul className="divide-y divide-gray-200">
                            {invitations.data.map((inv) => (
                                <li key={inv.id} className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                                    <div>
                                        <p className="text-sm font-medium text-gray-900">{inv.emailAddress}</p>
                                        <div className="flex items-center gap-2 mt-1">
                                            <span className="inline-flex items-center rounded-md bg-yellow-50 px-2 py-1 text-xs font-medium text-yellow-800 ring-1 ring-inset ring-yellow-600/20">
                                                Pendiente
                                            </span>
                                            <span className="text-xs text-gray-500">Rol: {inv.role}</span>
                                        </div>
                                    </div>
                                    <button 
                                        onClick={() => handleRevokeInvitation(inv)}
                                        className="text-red-600 hover:text-red-900 text-sm font-medium px-4 py-2 bg-red-50 hover:bg-red-100 rounded-md transition-colors w-full sm:w-auto text-center"
                                    >
                                        Revocar
                                    </button>
                                </li>
                            ))}
                        </ul>
                    </div>
                )}
            </div>
        </div>
    );
}
