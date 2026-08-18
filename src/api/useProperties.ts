import {
    useMutation,
    useQuery,
    useQueryClient
} from '@tanstack/react-query';
import { fetchClient } from './fetchClient';
import type { Property, PropertyStatus } from '../types/property';

const propertyKeys = {
    all: ["properties"] as const,
    detail: (id: string | undefined) => ["property", id] as const
};

export type NewProperty = Omit<Property, 'id'>;
type PropertiesResponse = Property[];
type PropertyResponse = Property;
type UpdateFavoriteRequest = Pick<Property, "favorite">;
type UpdateStatusRequest = Pick<Property, "status">;

export function useProperties() {
    // GET /properties loads the dashboard list and keeps it cached for reuse.
    const getProperties = () =>
        fetchClient.GET<PropertiesResponse>("/properties");

    return useQuery({
        queryKey: propertyKeys.all,
        queryFn: getProperties
    });
}

export function useProperty(id: string | undefined) {
    // GET /properties/:id loads one detail record and waits until an id exists.
    const getPropertyById = () =>
        fetchClient.GET<PropertyResponse>("/properties/:id", {
            params: {
                path: { id: id! }
            }
        });

    return useQuery({
        queryKey: propertyKeys.detail(id),
        queryFn: getPropertyById,
        enabled: Boolean(id)
    });
}

export function useToggleFavorite() {
    const queryClient = useQueryClient();

    // PATCH /properties/:id flips favorite while leaving all other fields untouched.
    const updateFavorite = (property: Property) =>
        fetchClient.PATCH<PropertyResponse, UpdateFavoriteRequest>("/properties/:id", {
            params: {
                path: { id: property.id }
            },
            body: { favorite: !property.favorite }
        });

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
    const updateStatus = ({
        propertyId,
        status
    }: {
        propertyId: string;
        status: PropertyStatus;
    }) =>
        fetchClient.PATCH<PropertyResponse, UpdateStatusRequest>("/properties/:id", {
            params: {
                path: { id: propertyId }
            },
            body: { status }
        });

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
    const deleteProperty = (propertyId: string) =>
        fetchClient.DELETE<void>("/properties/:id", {
            params: {
                path: { id: propertyId }
            }
        });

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
    const addProperty = (property: NewProperty) =>
        fetchClient.POST<PropertyResponse, NewProperty>("/properties", {
            body: property
        });

    return useMutation({
        mutationFn: addProperty,
        onSuccess: () => {
            queryClient.invalidateQueries({
                queryKey: propertyKeys.all
            });
        }
    });
}
