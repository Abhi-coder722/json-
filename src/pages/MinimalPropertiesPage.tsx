import { useMemo, useState } from "react";
import {
  Alert,
  Box,
  Container,
  FormControl,
  InputAdornment,
  InputLabel,
  LinearProgress,
  MenuItem,
  Paper,
  Select,
  Stack,
  TextField,
  Typography
} from "@mui/material";
import LocationCityIcon from "@mui/icons-material/LocationCity";
import SearchIcon from "@mui/icons-material/Search";
import TuneIcon from "@mui/icons-material/Tune";
import PropertyList from "../components/PropertyList";
import {
  useProperties,
  useToggleFavorite
} from "../api/useProperties";

function MinimalPropertiesPage() {
  const [search, setSearch] = useState("");
  const [city, setCity] = useState("all");
  const [status, setStatus] = useState("all");
  const [sort, setSort] = useState("none");

  const {
    data: properties = [],
    isLoading,
    isError
  } = useProperties();
  const toggleFavorite = useToggleFavorite();

  const cities = useMemo(
    () => Array.from(
      new Set(
        properties
          .map((property) => property.city)
          .filter((value): value is string => Boolean(value))
      )
    ).sort((a, b) => a.localeCompare(b)),
    [properties]
  );

  const visibleProperties = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();
    const filtered = properties.filter((property) => {
      const title = property.title ?? "";
      const propertyCity = property.city ?? "";

      const matchesSearch =
        normalizedSearch.length === 0 ||
        title.toLowerCase().includes(normalizedSearch) ||
        propertyCity.toLowerCase().includes(normalizedSearch);
      const matchesCity = city === "all" || propertyCity === city;
      const matchesStatus = status === "all" || property.status === status;

      return matchesSearch && matchesCity && matchesStatus;
    });

    if (sort === "price-asc") {
      return filtered.sort((a, b) => (a.price ?? 0) - (b.price ?? 0));
    }

    if (sort === "price-desc") {
      return filtered.sort((a, b) => (b.price ?? 0) - (a.price ?? 0));
    }

    return filtered;
  }, [city, properties, search, sort, status]);

  if (isLoading) {
    return (
      <Box sx={{ minHeight: "100vh", bgcolor: "background.default" }}>
        <LinearProgress />
      </Box>
    );
  }

  if (isError) {
    return (
      <Container maxWidth="md" sx={{ py: 8 }}>
        <Alert severity="error">
          Could not load properties. Start the API with npm run api and refresh the page.
        </Alert>
      </Container>
    );
  }

  return (
    <Box component="main" sx={{ minHeight: "100vh", bgcolor: "background.default" }}>
      <Container maxWidth="xl" sx={{ py: 3 }}>
        <Stack spacing={3}>
          <Paper
            elevation={0}
            sx={{
              p: { xs: 2.5, md: 3 },
              border: "1px solid",
              borderColor: "divider"
            }}
          >
            <Stack spacing={2}>
              <Box>
                <Typography variant="h1" sx={{ fontSize: { xs: 30, md: 40 }, mb: 0.5 }}>
                  Minimal Properties
                </Typography>
                <Typography color="text.secondary">
                  A focused view with search, two filters, and one sorting control.
                </Typography>
              </Box>
              <Stack direction={{ xs: "column", md: "row" }} spacing={2}>
                <TextField
                  fullWidth
                  label="Search"
                  placeholder="Title or city"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  slotProps={{
                    input: {
                      startAdornment: (
                        <InputAdornment position="start">
                          <SearchIcon />
                        </InputAdornment>
                      )
                    }
                  }}
                />
                <FormControl sx={{ minWidth: { xs: "100%", md: 190 } }}>
                  <InputLabel id="minimal-city-label">City</InputLabel>
                  <Select
                    labelId="minimal-city-label"
                    label="City"
                    value={city}
                    onChange={(event) => setCity(event.target.value)}
                    startAdornment={<LocationCityIcon sx={{ mr: 1, color: "text.secondary" }} />}
                  >
                    <MenuItem value="all">All cities</MenuItem>
                    {cities.map((cityName) => (
                      <MenuItem key={cityName} value={cityName}>
                        {cityName}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
                <FormControl sx={{ minWidth: { xs: "100%", md: 190 } }}>
                  <InputLabel id="minimal-status-label">Status</InputLabel>
                  <Select
                    labelId="minimal-status-label"
                    label="Status"
                    value={status}
                    onChange={(event) => setStatus(event.target.value)}
                  >
                    <MenuItem value="all">All</MenuItem>
                    <MenuItem value="available">Available</MenuItem>
                    <MenuItem value="reserved">Reserved</MenuItem>
                    <MenuItem value="sold">Sold</MenuItem>
                  </Select>
                </FormControl>
                <FormControl sx={{ minWidth: { xs: "100%", md: 210 } }}>
                  <InputLabel id="minimal-sort-label">Sort</InputLabel>
                  <Select
                    labelId="minimal-sort-label"
                    label="Sort"
                    value={sort}
                    onChange={(event) => setSort(event.target.value)}
                    startAdornment={<TuneIcon sx={{ mr: 1, color: "text.secondary" }} />}
                  >
                    <MenuItem value="none">Default sorting</MenuItem>
                    <MenuItem value="price-asc">Price: low to high</MenuItem>
                    <MenuItem value="price-desc">Price: high to low</MenuItem>
                  </Select>
                </FormControl>
              </Stack>
            </Stack>
          </Paper>

          <PropertyList
            properties={visibleProperties}
            onToggleFavorite={(property) => toggleFavorite.mutate(property)}
          />
        </Stack>
      </Container>
    </Box>
  );
}

export default MinimalPropertiesPage;
