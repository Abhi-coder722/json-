import {
    useMutation,
    useQuery,
    useQueryClient
} from '@tanstack/react-query';
import type { Property, PropertyStatus } from '../types/property';

const API_URL = "http://localhost:3001/properties";
const propertyKeys = {
    all: ["properties"] as const,
    detail: (id: string | undefined) => ["property", id] as const
};

export type NewProperty = Omit<Property, 'id'>;

export function useProperties() {
    // GET /properties loads the dashboard list and keeps it cached for reuse.
    async function getProperties(): Promise<Property[]> {
        const response = await fetch(API_URL);

        if (!response.ok) {
            throw new Error(`Failed to fetch properties: ${response.status} ${response.statusText}`);
        }

        return response.json();
    }

    return useQuery({
        queryKey: propertyKeys.all,
        queryFn: getProperties
    });
}

export function useProperty(id: string | undefined) {
    // GET /properties/:id loads one detail record and waits until an id exists.
    async function getPropertyById(): Promise<Property> {
        const response = await fetch(`${API_URL}/${id}`);

        if (!response.ok) {
            throw new Error(`Failed to fetch property with id ${id}: ${response.status} ${response.statusText}`);
        }

        return response.json();
    }

    return useQuery({
        queryKey: propertyKeys.detail(id),
        queryFn: getPropertyById,
        enabled: Boolean(id)
    });
}

export function useToggleFavorite() {
    const queryClient = useQueryClient();

    // PATCH /properties/:id flips favorite while leaving all other fields untouched.
    async function updateFavorite(property: Property): Promise<Property> {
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

    return useMutation({
        mutationFn: updateFavorite,
        onSuccess: (property) => {
            queryClient.invalidateQueries({
                queryKey: propertyKeys.all
            });
            queryClient.setQueryData(
                propertyKeys.detail(String(property.id)),
                property
            );
        }
    });
}

export function useUpdatePropertyStatus() {
    const queryClient = useQueryClient();

    // PATCH /properties/:id sends only status, then syncs list and detail caches.
    async function updateStatus({
        propertyId,
        status
    }: {
        propertyId: string;
        status: PropertyStatus;
    }): Promise<Property> {
        const response = await fetch(`${API_URL}/${propertyId}`, {
            method: 'PATCH',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ status }),
        });

        if (!response.ok) {
            throw new Error(`Failed to update status for property with id ${propertyId}: ${response.status} ${response.statusText}`);
        }

        return response.json();
    }

    return useMutation({
        mutationFn: updateStatus,
        onSuccess: (property) => {
            queryClient.invalidateQueries({
                queryKey: propertyKeys.all
            });
            queryClient.setQueryData(
                propertyKeys.detail(String(property.id)),
                property
            );
        }
    });
}

export function useDeleteProperty() {
    const queryClient = useQueryClient();

    // DELETE /properties/:id removes a record and refreshes the dashboard list.
    async function deleteProperty(propertyId: string): Promise<void> {
        const response = await fetch(`${API_URL}/${propertyId}`, {
            method: 'DELETE',
        });

        if (!response.ok) {
            throw new Error(`Failed to delete property with id ${propertyId}: ${response.status} ${response.statusText}`);
        }
    }

    return useMutation({
        mutationFn: deleteProperty,
        onSuccess: () => {
            queryClient.invalidateQueries({
                queryKey: propertyKeys.all
            });
        }
    });
}

export function useAddProperty() {
    const queryClient = useQueryClient();

    // POST /properties creates a record; JSON Server returns it with its generated id.
    async function addProperty(property: NewProperty): Promise<Property> {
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

    return useMutation({
        mutationFn: addProperty,
        onSuccess: () => {
            queryClient.invalidateQueries({
                queryKey: propertyKeys.all
            });
        }
    });
}
