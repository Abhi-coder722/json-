import type { Property, PropertyStatus } from '../types/property';

const API_URL = "http://localhost:3001/properties";

export async function getProperties(): Promise<Property[]> {
    const response = await fetch(API_URL);
    if (!response.ok) {
        throw new Error(`Failed to fetch properties: ${response.status} ${response.statusText}`);
    }
    else{
return response.json();
    }
}
export async function getPropertyById(id: string): Promise<Property> {
    const response = await fetch(`${API_URL}/${id}`);
    if (!response.ok) {
        throw new Error(`Failed to fetch property with id ${id}: ${response.status} ${response.statusText}`);
    }
    return response.json();
}

export async function updateFavorite(property: Property): Promise<Property> {
    const response = await fetch(`${API_URL}/${property.id}`, {
        method: 'PATCH',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({ favorite: !property.favorite }),
    });

    if (!response.ok) {
        throw new Error(`Failed to update favorite status for property with id ${property.id}: ${response.status} ${response.statusText}`);
    }
    return response.json();
}
        
export async function updateStatus(id: string, status: PropertyStatus): Promise<Property> {
    const response = await fetch(`${API_URL}/${id}`, {
        method: 'PATCH',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({ status }),
    });

    if (!response.ok) {
        throw new Error(`Failed to update status for property with id ${id}: ${response.status} ${response.statusText}`);
    }
    return response.json();
}

export async function deleteProperty(id: string): Promise<void> {
    const response = await fetch(`${API_URL}/${id}`, {
        method: 'DELETE',
    });

    if (!response.ok) {
        throw new Error(`Failed to delete property with id ${id}: ${response.status} ${response.statusText}`);
    }
}

export async function addProperty(property: Omit<Property, 'id'>): Promise<Property> {
    const response = await fetch(API_URL, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(property),
    });

    if (!response.ok) {
        throw new Error(`Failed to add property: ${response.status} ${response.statusText}`);
    }
    return response.json();
}

