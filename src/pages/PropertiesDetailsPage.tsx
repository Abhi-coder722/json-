import { useParams, Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { getPropertyById } from "../api/useProperties";
import {
  Alert,
  Box,
  Button,
  Chip,
  Container,
  Divider,
  Grid,
  LinearProgress,
  Paper,
  Stack,
  Typography
} from "@mui/material";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import BedIcon from "@mui/icons-material/Bed";
import LocationOnIcon from "@mui/icons-material/LocationOn";
import SquareFootIcon from "@mui/icons-material/SquareFoot";

function PropertyDetailsPage() {
  const { id } = useParams();

  const {
    data: property,
    isLoading,
    isError
  } = useQuery({
    queryKey: ["property", id],
    queryFn: () => getPropertyById(id!),
    enabled: Boolean(id)
  });

  if (isLoading) {
    return (
      <Box sx={{ minHeight: "100vh", bgcolor: "background.default" }}>
        <LinearProgress />
      </Box>
    );
  }

  if (isError || !property) {
    return (
      <Container maxWidth="md" sx={{ py: 8 }}>
        <Alert severity="error">Property not found.</Alert>
      </Container>
    );
  }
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
    <Box component="main" sx={{ minHeight: "100vh", bgcolor: "background.default" }}>
      <Container maxWidth="lg" sx={{ py: { xs: 3, md: 5 } }}>
        <Stack spacing={3}>
          <Button
            component={Link}
            to="/"
            startIcon={<ArrowBackIcon />}
            sx={{ alignSelf: "flex-start" }}
          >
            Back to dashboard
          </Button>

          <Paper
            elevation={0}
            sx={{
              overflow: "hidden",
              border: "1px solid",
              borderColor: "divider"
            }}
          >
            <Grid container>
              <Grid size={{ xs: 12, md: 7 }}>
                <Box
                  component="img"
                  src={image}
                  alt={title}
                  sx={{
                    display: "block",
                    width: "100%",
                    height: "100%",
                    minHeight: { xs: 280, md: 520 },
                    objectFit: "cover"
                  }}
                />
              </Grid>
              <Grid size={{ xs: 12, md: 5 }}>
                <Stack spacing={2.5} sx={{ p: { xs: 2.5, md: 4 } }}>
                  <Chip
                    label={status}
                    color={status === "available" ? "success" : status === "reserved" ? "warning" : "default"}
                    sx={{ alignSelf: "flex-start", textTransform: "capitalize", fontWeight: 700 }}
                  />
                  <Box>
                    <Typography variant="h1" sx={{ fontSize: { xs: 34, md: 44 }, mb: 1 }}>
                      {title}
                    </Typography>
                    <Stack direction="row" spacing={1} sx={{ alignItems: "center", color: "text.secondary" }}>
                      <LocationOnIcon fontSize="small" />
                      <Typography>{city}</Typography>
                    </Stack>
                  </Box>
                  <Typography variant="h4" sx={{ fontWeight: 850 }}>
                    {price}
                  </Typography>
                  <Divider />
                  <Stack direction="row" spacing={1.5} useFlexGap sx={{ flexWrap: "wrap" }}>
                    <Chip icon={<BedIcon />} label={bedrooms} variant="outlined" />
                    <Chip icon={<SquareFootIcon />} label={size} variant="outlined" />
                  </Stack>
                  <Typography color="text.secondary">
                    A focused overview of this listing for quick evaluation and comparison inside the portfolio.
                  </Typography>
                </Stack>
              </Grid>
            </Grid>
          </Paper>
        </Stack>
      </Container>
    </Box>
  );
}

export default PropertyDetailsPage;
