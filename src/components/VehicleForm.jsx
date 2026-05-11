import React from 'react';
import api from '@/lib/api';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Car, CheckCircle2, AlertCircle, ArrowLeft } from "lucide-react";
import { Link, useNavigate } from 'react-router-dom';

const schema = yup.object({
    plate: yup.string().required('La placa es obligatoria'),
    make: yup.string().required('La marca es obligatoria'),
    model: yup.string().required('El modelo es obligatorio'),
    year: yup.number().typeError('Debe ser un número').min(1900, 'Año inválido').max(new Date().getFullYear() + 1, 'Año inválido').nullable().transform((v, o) => o === '' ? null : v),
    currentMileage: yup.number().typeError('Debe ser un número').min(0, 'No puede ser negativo').nullable().transform((v, o) => o === '' ? null : v),
}).required();

const VehicleForm = () => {
    const navigate = useNavigate();
    const { register, handleSubmit, formState: { errors }, reset } = useForm({
        resolver: yupResolver(schema)
    });

    const onSubmit = async (data) => {
        try {
            const cleanData = { ...data };
            if (cleanData.year) cleanData.year = parseInt(cleanData.year);
            if (cleanData.currentMileage) cleanData.currentMileage = parseFloat(cleanData.currentMileage);

            await api.post('/vehicle', cleanData);
            reset();
            alert('¡Unidad registrada con éxito!');
            navigate('/');
        } catch (error) {
            console.error('Error:', error);
            const message = error.response?.data?.message || 'Hubo un error al guardar.';
            alert(Array.isArray(message) ? message.join('\n') : message);
        }
    };

    return (
        <div className="max-w-2xl mx-auto space-y-6">
            <Link to="/" className="inline-flex items-center text-sm font-medium text-indigo-600 hover:text-indigo-700 transition-colors">
                <ArrowLeft className="mr-2 h-4 w-4" /> Volver al Dashboard
            </Link>

            <Card className="border-none shadow-xl bg-white overflow-hidden">
                <CardHeader className="bg-gradient-to-r from-indigo-600 to-indigo-700 text-white p-8">
                    <div className="flex items-center gap-4 mb-2">
                        <div className="p-3 bg-white/20 rounded-xl backdrop-blur-sm">
                            <Car className="h-6 w-6 text-white" />
                        </div>
                        <Badge className="bg-emerald-400 text-emerald-950 border-none font-bold">NUEVO</Badge>
                    </div>
                    <CardTitle className="text-2xl font-bold">Registrar Nueva Unidad</CardTitle>
                    <CardDescription className="text-indigo-100 mt-1">
                        Ingresa los datos técnicos y operativos para dar de alta el vehículo en el sistema.
                    </CardDescription>
                </CardHeader>

                <CardContent className="p-8">
                    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="space-y-2">
                                <label className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                                    Placa <span className="text-red-500">*</span>
                                </label>
                                <Input
                                    {...register("plate")}
                                    placeholder="Ej: AB123CD"
                                    className={errors.plate ? 'border-red-500 focus-visible:ring-red-500' : 'bg-gray-50/50 border-gray-200'}
                                />
                                {errors.plate && <p className="text-red-500 text-xs flex items-center gap-1"><AlertCircle size={12} /> {errors.plate.message}</p>}
                            </div>


                            <div className="space-y-2">
                                <label className="text-sm font-semibold text-gray-700">Alias</label>
                                <Input {...register("alias")} placeholder="Ej: H1, Unidad-01" className="bg-gray-50/50 border-gray-200" />
                            </div>

                            <div className="space-y-2">
                                <label className="text-sm font-semibold text-gray-700">Marca <span className="text-red-500">*</span></label>
                                <Input
                                    {...register("make")}
                                    placeholder="Ej: Toyota, Volvo"
                                    className={errors.make ? 'border-red-500 focus-visible:ring-red-500' : 'bg-gray-50/50 border-gray-200'}
                                />
                                {errors.make && <p className="text-red-500 text-xs flex items-center gap-1"><AlertCircle size={12} /> {errors.make.message}</p>}
                            </div>

                            <div className="space-y-2">
                                <label className="text-sm font-semibold text-gray-700">Modelo <span className="text-red-500">*</span></label>
                                <Input
                                    {...register("model")}
                                    placeholder="Ej: Hilux, FH16"
                                    className={errors.model ? 'border-red-500 focus-visible:ring-red-500' : 'bg-gray-50/50 border-gray-200'}
                                />
                                {errors.model && <p className="text-red-500 text-xs flex items-center gap-1"><AlertCircle size={12} /> {errors.model.message}</p>}
                            </div>

                            <div className="space-y-2">
                                <label className="text-sm font-semibold text-gray-700">Año de Fabricación</label>
                                <Input
                                    {...register("year")}
                                    type="number"
                                    placeholder="Ej: 2024"
                                    className={errors.year ? 'border-red-500 focus-visible:ring-red-500' : 'bg-gray-50/50 border-gray-200'}
                                />
                                {errors.year && <p className="text-red-500 text-xs flex items-center gap-1"><AlertCircle size={12} /> {errors.year.message}</p>}
                            </div>

                            <div className="space-y-2">
                                <label className="text-sm font-semibold text-gray-700">Kilometraje Inicial</label>
                                <Input
                                    {...register("currentMileage")}
                                    type="number"
                                    placeholder="Ej: 0.00"
                                    className={errors.currentMileage ? 'border-red-500 focus-visible:ring-red-500' : 'bg-gray-50/50 border-gray-200'}
                                />
                                {errors.currentMileage && <p className="text-red-500 text-xs flex items-center gap-1"><AlertCircle size={12} /> {errors.currentMileage.message}</p>}
                            </div>
                        </div>

                        {/* Nueva sección: Datos Técnicos Extendidos */}
                        <div className="pt-4 mt-2 border-t border-gray-100">
                            <h3 className="text-sm font-bold text-gray-800 mb-4">Datos Técnicos Extendidos</h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="space-y-2">
                                    <label className="text-sm font-semibold text-gray-700">Color</label>
                                    <Input {...register("color")} placeholder="Ej: Blanco, Rojo" className="bg-gray-50/50 border-gray-200" />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-sm font-semibold text-gray-700">Tipo de Combustible</label>
                                    <Input {...register("fuelType")} placeholder="Ej: Diésel, Gasolina" className="bg-gray-50/50 border-gray-200" />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-sm font-semibold text-gray-700">Número de Motor</label>
                                    <Input {...register("engineNumber")} placeholder="Ej: 1KD-FTV" className="bg-gray-50/50 border-gray-200" />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-sm font-semibold text-gray-700">VIN / Chasis</label>
                                    <Input {...register("vin")} placeholder="Ej: JSA12345..." className="bg-gray-50/50 border-gray-200" />
                                </div>
                            </div>
                        </div>

                        <div className="pt-6 border-t border-gray-100 flex gap-4">
                            <Button type="submit" className="flex-1 bg-indigo-600 hover:bg-indigo-700 h-11 text-white shadow-lg shadow-indigo-100 transition-all font-bold">
                                <CheckCircle2 className="mr-2 h-5 w-5" /> Guardar Vehículo en Base de Datos
                            </Button>
                            <Link to="/" className="flex-1">
                                <Button variant="outline" className="w-full h-11 text-gray-600 border-gray-200 hover:bg-gray-50 transition-all">
                                    Cancelar
                                </Button>
                            </Link>
                        </div>
                    </form>
                </CardContent>
            </Card>

            <div className="p-4 bg-amber-50 rounded-lg border border-amber-100 flex gap-3 items-start">
                <AlertCircle className="text-amber-500 shrink-0 mt-0.5" size={18} />
                <p className="text-sm text-amber-800">
                    <strong>Aviso:</strong> Los campos con asterisco (*) son obligatorios para asegurar el correcto seguimiento del mantenimiento de la flota.
                </p>
            </div>
        </div>
    );
};

export default VehicleForm;