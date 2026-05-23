export interface VehicleModel {
    id: string;
    brand: string;
    modelName: string;
    batteryCapacityKwh: number;
    energyConsumptionKwhPerKm: number;
    imageUrl: string | null;
    isActive: boolean;
    createdAt?: string;
    updatedAt?: string;
}

export interface CreateVehiclePayload {
    brand: string;
    modelName: string;
    batteryCapacityKwh: number;
    energyConsumptionKwhPerKm: number;
    imageUrl?: string | null;
    isActive: boolean;
}

export interface UpdateVehiclePayload {
    brand: string;
    modelName: string;
    batteryCapacityKwh: number;
    energyConsumptionKwhPerKm: number;
    imageUrl?: string | null;
    isActive: boolean;
}
