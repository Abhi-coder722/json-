import PropertyCard from "./PropertyCard";
import type { Property } from "../types/property";
import { Alert, Grid } from "@mui/material";

interface PropertyListProps {
  properties: Property[];
  onToggleFavorite: (property: Property) => void;
}

function PropertyList({
  properties,
  onToggleFavorite
}: PropertyListProps) {
  if (properties.length === 0) {
    return (
      <Alert severity="info">
        No properties match the current filters.
      </Alert>
    );
  }

  return (
    <Grid container spacing={2.5} component="section">
      {properties.map((property) => (
        <Grid key={property.id} size={{ xs: 12, sm: 6, lg: 4 }}>
          <PropertyCard
            property={property}
            onToggleFavorite={onToggleFavorite}
          />
        </Grid>
      ))}
    </Grid>
  );
}

export default PropertyList;
