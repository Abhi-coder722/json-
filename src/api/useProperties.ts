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

export function useProperties(id?: string) {
    const queryClient = useQueryClient();

    // Loads every property for the dashboard. React Query caches the response under propertyKeys.all.
    async function getProperties(): Promise<Property[]> {
        const response = await fetch(API_URL);

        if (!response.ok) {
            throw new Error(`Failed to fetch properties: ${response.status} ${response.statusText}`);
        }

        return response.json();
    }

    // Loads one property by id for the details page. It only runs when an id is provided.
    async function getPropertyById(propertyId: string): Promise<Property> {
        const response = await fetch(`${API_URL}/${propertyId}`);

        if (!response.ok) {
            throw new Error(`Failed to fetch property with id ${propertyId}: ${response.status} ${response.statusText}`);
        }

        return response.json();
    }

    // Toggles the favorite flag with PATCH, then refreshes the list and updates the detail cache.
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

    // Updates only the status field with PATCH so other property data remains unchanged.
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

    // Deletes a property by id and lets React Query refetch the dashboard list afterward.
    async function deleteProperty(propertyId: string): Promise<void> {
        const response = await fetch(`${API_URL}/${propertyId}`, {
            method: 'DELETE',
        });

        if (!response.ok) {
            throw new Error(`Failed to delete property with id ${propertyId}: ${response.status} ${response.statusText}`);
        }
    }

    // Creates a new property with POST. JSON Server assigns the id and returns the created record.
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

    const propertiesQuery = useQuery({
        queryKey: propertyKeys.all,
        queryFn: getProperties
    });

    const propertyQuery = useQuery({
        queryKey: propertyKeys.detail(id),
        queryFn: () => getPropertyById(id!),
        enabled: Boolean(id)
    });

    const toggleFavorite = useMutation({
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

    const updatePropertyStatus = useMutation({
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

    const deletePropertyMutation = useMutation({
        mutationFn: deleteProperty,
        onSuccess: () => {
            queryClient.invalidateQueries({
                queryKey: propertyKeys.all
            });
        }
    });

    const addPropertyMutation = useMutation({
        mutationFn: addProperty,
        onSuccess: () => {
            queryClient.invalidateQueries({
                queryKey: propertyKeys.all
            });
        }
    });

    return {
        propertiesQuery,
        propertyQuery,
        toggleFavorite,
        updatePropertyStatus,
        deleteProperty: deletePropertyMutation,
        addProperty: addPropertyMutation
    };
}
