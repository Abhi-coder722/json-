import { Link } from "react-router-dom";
import type { Property } from "../types/property";
import {
  Box,
  Button,
  Card,
  CardActions,
  CardContent,
  CardMedia,
  Chip,
  IconButton,
  Stack,
  Tooltip,
  Typography
} from "@mui/material";
import BedIcon from "@mui/icons-material/Bed";
import FavoriteIcon from "@mui/icons-material/Favorite";
import FavoriteBorderIcon from "@mui/icons-material/FavoriteBorder";
import OpenInNewIcon from "@mui/icons-material/OpenInNew";
import SquareFootIcon from "@mui/icons-material/SquareFoot";

interface PropertyCardProps {
  property: Property;
  onToggleFavorite: (property: Property) => void;
}

function PropertyCard({
  property,
  onToggleFavorite
}: PropertyCardProps) {
  const statusColor = {
    available: "success",
    reserved: "warning",
    sold: "default"
  } as const;
  const title = property.title || "Untitled property";
  const city = property.city || "City unavailable";
  const image = property.image || "https://images.unsplash.com/photo-1560518883-ce09059eeffa";
  const status = property.status ?? "available";
  const price = property.price == null
    ? "Price on request"
    : `€${property.price.toLocaleString()}`;
  const bedrooms = property.bedrooms == null
    ? "Bedrooms n/a"
    : `${property.bedrooms} bedrooms`;
  const size = property.size == null
    ? "Size n/a"
    : `${property.size} m²`;

  return (
    <Card
      component="article"
      elevation={0}
      sx={{
        height: "100%",
        border: "1px solid",
        borderColor: "divider",
        display: "flex",
        flexDirection: "column",
        overflow: "hidden"
      }}
    >
      <Box sx={{ position: "relative" }}>
        <CardMedia
          component="img"
          image={image}
          alt={title}
          sx={{ aspectRatio: "16 / 10", objectFit: "cover" }}
        />
        <Chip
          label={status}
          color={statusColor[status]}
          size="small"
          sx={{
            position: "absolute",
            left: 12,
            top: 12,
            textTransform: "capitalize",
            fontWeight: 700
          }}
        />
        <Tooltip title={property.favorite ? "Remove favorite" : "Add favorite"}>
          <IconButton
            aria-label={property.favorite ? "Remove favorite" : "Add favorite"}
            onClick={() => onToggleFavorite(property)}
            sx={{
              position: "absolute",
              right: 10,
              top: 10,
              bgcolor: "background.paper",
              boxShadow: 2,
              "&:hover": { bgcolor: "background.paper" }
            }}
          >
            {property.favorite ? (
              <FavoriteIcon color="secondary" />
            ) : (
              <FavoriteBorderIcon />
            )}
          </IconButton>
        </Tooltip>
      </Box>

      <CardContent sx={{ flexGrow: 1 }}>
        <Typography variant="h2" sx={{ fontSize: 22, mb: 0.5 }}>
          {title}
        </Typography>
        <Typography color="text.secondary" sx={{ mb: 2 }}>
          {city}
        </Typography>
        <Typography variant="h5" sx={{ mb: 2, fontWeight: 800 }}>
          {price}
        </Typography>
        <Stack direction="row" spacing={1} useFlexGap sx={{ flexWrap: "wrap" }}>
          <Chip
            icon={<BedIcon />}
            label={bedrooms}
            variant="outlined"
          />
          <Chip
            icon={<SquareFootIcon />}
            label={size}
            variant="outlined"
          />
        </Stack>
      </CardContent>

      <CardActions sx={{ p: 2, pt: 0 }}>
        <Button
          fullWidth
          component={Link}
          to={`/properties/${property.id}`}
          variant="contained"
          endIcon={<OpenInNewIcon />}
        >
          View details
        </Button>
      </CardActions>
    </Card>
  );
}

export default PropertyCard;
