import React, { useEffect, useState } from 'react';
import api from '@/lib/api';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PlusCircle, Car, Settings, BarChart3, Clock, MapPin } from "lucide-react";
import { Link } from 'react-router-dom';

const Dashboard = () => {
    const [vehicles, setVehicles] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchVehicles = async () => {
            try {
                const response = await api.get('/vehicle');
                setVehicles(response.data);
            } catch (error) {
                console.error('Error fetching vehicles:', error);
            } finally {
                setLoading(false);
            }
        };
        fetchVehicles();
    }, []);

    const getStatusBadge = (status) => {
        const colors = {
            active: "bg-emerald-500",
            maintenance: "bg-amber-500",
            inactive: "bg-gray-500",
            operational: "bg-blue-500",
            sold: "bg-red-500"
        };
        return <Badge className={`${colors[status] || "bg-gray-500"} text-white border-none capitalize`}>{status}</Badge>;
    };

    const stats = [
        { title: "Total Vehículos", value: vehicles.length, icon: Car, color: "text-blue-600" },
        { title: "En Ruta/Activos", value: vehicles.filter(v => v.status === 'active').length, icon: MapPin, color: "text-emerald-600" },
        { title: "En Mantenimiento", value: vehicles.filter(v => v.status === 'maintenance').length, icon: Clock, color: "text-amber-600" },
        { title: "Eficiencia Flota", value: "94%", icon: BarChart3, color: "text-indigo-600" }
    ];

    return (
        <div className="space-y-8">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900 tracking-tight text-white">Dashboard de Flota</h1>
                    <p className="text-gray-500 mt-1">Monitorea y gestiona el estado operativo de tus unidades</p>
                </div>
                <Link to="/vehiculos/nuevo">
                    <Button className="bg-indigo-600 hover:bg-indigo-700 shadow-sm transition-all text-white">
                        <PlusCircle className="mr-2 h-4 w-4" /> Registrar Unidad
                    </Button>
                </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {stats.map((stat, idx) => (
                    <Card key={idx} className="border-none shadow-md bg-white/50 backdrop-blur-sm border border-gray-100">
                        <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
                            <CardTitle className="text-sm font-medium text-gray-600">{stat.title}</CardTitle>
                            <stat.icon className={`h-4 w-4 ${stat.color}`} />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold text-gray-900">{stat.value}</div>
                        </CardContent>
                    </Card>
                ))}
            </div>

            <Card className="border-none shadow-lg overflow-hidden bg-white">
                <CardHeader className="bg-gray-50/50 border-b border-gray-100">
                    <div className="flex justify-between items-center">
                        <CardTitle className="text-lg font-semibold text-gray-800">Listado de Unidades</CardTitle>
                        <Button variant="outline" size="sm" className="text-gray-500">
                            <Settings className="mr-2 h-4 w-4" /> Filtros
                        </Button>
                    </div>
                </CardHeader>
                <CardContent className="p-0">
                    <Table>
                        <TableHeader>
                            <TableRow className="bg-gray-50/30">
                                <TableHead className="font-semibold text-gray-700">Placa</TableHead>
                                <TableHead className="font-semibold text-gray-700">Marca / Modelo</TableHead>
                                <TableHead className="font-semibold text-gray-700">Kilometraje</TableHead>
                                <TableHead className="font-semibold text-gray-700">Identificación (Alias)</TableHead>
                                <TableHead className="font-semibold text-gray-700">Estado</TableHead>
                                <TableHead className="font-semibold text-gray-700 text-right">Acciones</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {loading ? (
                                Array.from({ length: 3 }).map((_, i) => (
                                    <TableRow key={i}>
                                        <TableCell colSpan={6} className="h-12 text-center text-gray-400">Cargando...</TableCell>
                                    </TableRow>
                                ))
                            ) : vehicles.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={6} className="h-24 text-center text-gray-500 italic">No hay vehículos registrados</TableCell>
                                </TableRow>
                            ) : (
                                vehicles.map((vehicle) => (
                                    <TableRow key={vehicle.id} className="hover:bg-gray-50/80 transition-colors">
                                        <TableCell className="font-mono font-medium text-indigo-600">{vehicle.plate}</TableCell>
                                        <TableCell>
                                            <div className="font-medium text-gray-900">{vehicle.make}</div>
                                            <div className="text-xs text-gray-500">{vehicle.model} - {vehicle.year}</div>
                                        </TableCell>
                                        <TableCell className="text-gray-600">
                                            {vehicle.currentMileage?.toLocaleString()} km
                                        </TableCell>
                                        <TableCell>
                                            <Badge variant="outline" className="text-xs font-normal text-gray-500">{vehicle.alias || '-'}</Badge>
                                        </TableCell>
                                        <TableCell>{getStatusBadge(vehicle.status)}</TableCell>
                                        <TableCell className="text-right">
                                            <Button variant="ghost" size="sm" className="text-indigo-600 hover:text-indigo-700 hover:bg-indigo-50">
                                                Ver Detalle
                                            </Button>
                                        </TableCell>
                                    </TableRow>
                                ))
                            )}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </div>
    );
};

export default Dashboard;
