export type PropertyStatus = 'available' | 'sold' | 'reserved';
export interface Property {
      id: number | string,
      title: string | null,
      city: string | null,
      price: number | null,
      bedrooms: number | null,
      size: number | null,
      status: PropertyStatus | null,
      favorite: boolean,
      image: string | null
    }
