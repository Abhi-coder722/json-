import {
  Alert,
  Box,
  Button,
  Chip,
  Container,
  FormControl,
  InputAdornment,
  InputLabel,
  LinearProgress,
  MenuItem,
  Paper,
  Select,
  Stack,
  Switch,
  TextField,
  Typography
} from "@mui/material";
import AddHomeIcon from "@mui/icons-material/AddHome";
import BedIcon from "@mui/icons-material/Bed";
import ClearIcon from "@mui/icons-material/Clear";
import EuroIcon from "@mui/icons-material/Euro";
import FavoriteIcon from "@mui/icons-material/Favorite";
import SearchIcon from "@mui/icons-material/Search";
import TuneIcon from "@mui/icons-material/Tune";
import HomeWorkIcon from "@mui/icons-material/HomeWork";


import PropertyList from "../components/PropertyList";
import AddPropertyForm from "../components/AddPropertyForm";
import {
  useAddProperty,
  useProperties,
  useToggleFavorite
} from "../api/useProperties";
import { useMemo, useState } from "react";

const priceBands = {
  all: { label: "Any price", min: 0, max: Number.POSITIVE_INFINITY },
  starter: { label: "Up to €500k", min: 0, max: 500000 },
  mid: { label: "€500k - €1m", min: 500000, max: 1000000 },
  premium: { label: "€1m - €2m", min: 1000000, max: 2000000 },
  luxury: { label: "€2m+", min: 2000000, max: Number.POSITIVE_INFINITY }
} as const;

function PropertiesPage() {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [sort, setSort] = useState("none");
  const [city, setCity] = useState("all");
  const [priceBand, setPriceBand] = useState<keyof typeof priceBands>("all");
  const [minBedrooms, setMinBedrooms] = useState("all");
  const [favoriteOnly, setFavoriteOnly] = useState(false);
  const [addModalOpen, setAddModalOpen] = useState(false);

  const propertiesQuery = useProperties();
  const toggleFavorite = useToggleFavorite();
  const addProperty = useAddProperty();
  const {
    data: properties = [],
    isLoading,
    isError
  } = propertiesQuery;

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
    const selectedPriceBand = priceBands[priceBand];
    const selectedBedrooms = minBedrooms === "all"
      ? 0
      : Number(minBedrooms);

    const filtered = properties.filter((property) => {
      const title = property.title ?? "";
      const propertyCity = property.city ?? "";
      const price = property.price ?? 0;
      const bedrooms = property.bedrooms ?? 0;

      const matchesSearch =
        normalizedSearch.length === 0 ||
        title.toLowerCase().includes(normalizedSearch) ||
        propertyCity.toLowerCase().includes(normalizedSearch);
      const matchesStatus = status === "all" || property.status === status;
      const matchesCity = city === "all" || propertyCity === city;
      const matchesFavorite = !favoriteOnly || property.favorite;
      const matchesPrice =
        price >= selectedPriceBand.min &&
        price <= selectedPriceBand.max;
      const matchesBedrooms = bedrooms >= selectedBedrooms;

      return (
        matchesSearch &&
        matchesStatus &&
        matchesCity &&
        matchesFavorite &&
        matchesPrice &&
        matchesBedrooms
      );
    });

    if (sort === "price-asc") {
      return filtered.sort((a, b) => (a.price ?? 0) - (b.price ?? 0));
    }

    if (sort === "price-desc") {
      return filtered.sort((a, b) => (b.price ?? 0) - (a.price ?? 0));
    }

    if (sort === "size-desc") {
      return filtered.sort((a, b) => (b.size ?? 0) - (a.size ?? 0));
    }

    if (sort === "bedrooms-desc") {
      return filtered.sort((a, b) => (b.bedrooms ?? 0) - (a.bedrooms ?? 0));
    }

    return filtered;
  }, [city, favoriteOnly, minBedrooms, priceBand, properties, search, sort, status]);

  const availableCount = useMemo(
    () => properties.filter((property) => property.status === "available").length,
    [properties]
  );
  const favoriteCount = useMemo(
    () => properties.filter((property) => property.favorite).length,
    [properties]
  );
  const resetFilters = () => {
    setSearch("");
    setStatus("all");
    setSort("none");
    setCity("all");
    setPriceBand("all");
    setMinBedrooms("all");
    setFavoriteOnly(false);
  };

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
      <Container maxWidth="xl" sx={{ py: { xs: 3, md: 5 } }}>
        <Stack spacing={3.5}>
          <Paper
            elevation={0}
            sx={{
              p: { xs: 2.5, md: 4 },
              border: "1px solid",
              borderColor: "divider"
            }}
          >
            <Stack
              direction={{ xs: "column", md: "row" }}
              spacing={3}
              sx={{
                alignItems: { xs: "flex-start", md: "center" },
                justifyContent: "space-between"
              }}
            >
              <Box>
                <Stack direction="row" spacing={1} sx={{ alignItems: "center", mb: 1 }}>
                  <HomeWorkIcon color="primary" />
                  <Typography variant="overline" color="primary" sx={{ fontWeight: 800 }}>
                    Portfolio
                  </Typography>
                </Stack>
                <Typography variant="h1" sx={{ fontSize: { xs: 34, md: 48 }, mb: 1 }}>
                  Property Dashboard
                </Typography>
                <Typography color="text.secondary" sx={{ maxWidth: 680 }}>
                  Review listings, compare prices, and keep track of favorites across your property pipeline.
                </Typography>
              </Box>
              <Stack direction="row" spacing={1} useFlexGap sx={{ flexWrap: "wrap" }}>
                <Chip label={`${properties.length} properties`} color="primary" />
                <Chip label={`${availableCount} available`} variant="outlined" />
                <Chip label={`${favoriteCount} favorites`} variant="outlined" />
                <Chip label={`${visibleProperties.length} shown`} color="secondary" variant="outlined" />
                <Button
                  variant="contained"
                  startIcon={<AddHomeIcon />}
                  onClick={() => setAddModalOpen(true)}
                >
                  Add property
                </Button>
              </Stack>
            </Stack>
          </Paper>

          <Paper
            elevation={0}
            sx={{
              p: 2,
              border: "1px solid",
              borderColor: "divider"
            }}
          >
            <Stack spacing={2}>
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
                <InputLabel id="city-label">City</InputLabel>
                <Select
                  labelId="city-label"
                  label="City"
                  value={city}
                  onChange={(event) => setCity(event.target.value)}
                >
                  <MenuItem value="all">All cities</MenuItem>
                  {cities.map((cityName) => (
                    <MenuItem key={cityName} value={cityName}>
                      {cityName}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
              <FormControl sx={{ minWidth: { xs: "100%", md: 220 } }}>
                <InputLabel id="sort-label">Sort</InputLabel>
                <Select
                  labelId="sort-label"
                  label="Sort"
                  value={sort}
                  onChange={(event) => setSort(event.target.value)}
                  startAdornment={<TuneIcon sx={{ mr: 1, color: "text.secondary" }} />}
                >
                  <MenuItem value="none">Default sorting</MenuItem>
                  <MenuItem value="price-asc">Price: low to high</MenuItem>
                  <MenuItem value="price-desc">Price: high to low</MenuItem>
                  <MenuItem value="size-desc">Largest first</MenuItem>
                  <MenuItem value="bedrooms-desc">Most bedrooms</MenuItem>
                </Select>
              </FormControl>
              </Stack>
              <Stack direction={{ xs: "column", md: "row" }} spacing={2}>
              <FormControl sx={{ minWidth: { xs: "100%", md: 190 } }}>
                <InputLabel id="status-label">Status</InputLabel>
                <Select
                  labelId="status-label"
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
              <FormControl sx={{ minWidth: { xs: "100%", md: 190 } }}>
                <InputLabel id="price-label">Price</InputLabel>
                <Select
                  labelId="price-label"
                  label="Price"
                  value={priceBand}
                  onChange={(event) =>
                    setPriceBand(event.target.value as keyof typeof priceBands)
                  }
                  startAdornment={<EuroIcon sx={{ mr: 1, color: "text.secondary" }} />}
                >
                  {Object.entries(priceBands).map(([value, option]) => (
                    <MenuItem key={value} value={value}>
                      {option.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
              <FormControl sx={{ minWidth: { xs: "100%", md: 190 } }}>
                <InputLabel id="bedrooms-label">Bedrooms</InputLabel>
                <Select
                  labelId="bedrooms-label"
                  label="Bedrooms"
                  value={minBedrooms}
                  onChange={(event) => setMinBedrooms(event.target.value)}
                  startAdornment={<BedIcon sx={{ mr: 1, color: "text.secondary" }} />}
                >
                  <MenuItem value="all">Any bedrooms</MenuItem>
                  <MenuItem value="1">1+ bedrooms</MenuItem>
                  <MenuItem value="2">2+ bedrooms</MenuItem>
                  <MenuItem value="3">3+ bedrooms</MenuItem>
                  <MenuItem value="4">4+ bedrooms</MenuItem>
                </Select>
              </FormControl>
              <Paper
                variant="outlined"
                sx={{
                  px: 1.5,
                  minHeight: 56,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 1,
                  minWidth: { xs: "100%", md: 210 }
                }}
              >
                <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
                  <FavoriteIcon color={favoriteOnly ? "secondary" : "disabled"} />
                  <Typography sx={{ fontWeight: 700 }}>Favorites</Typography>
                </Stack>
                <Switch
                  checked={favoriteOnly}
                  onChange={(event) => setFavoriteOnly(event.target.checked)}
                  slotProps={{
                    input: { "aria-label": "Show favorites only" }
                  }}
                />
              </Paper>
              <Button
                variant="outlined"
                startIcon={<ClearIcon />}
                onClick={resetFilters}
                sx={{ minHeight: 56, minWidth: { xs: "100%", md: 150 } }}
              >
                Reset
              </Button>
              </Stack>
            </Stack>
          </Paper>

          <PropertyList
            properties={visibleProperties}
            onToggleFavorite={(property) =>
              toggleFavorite.mutate(property)
            }
          />
          <AddPropertyForm
            open={addModalOpen}
            isSubmitting={addProperty.isPending}
            onClose={() => setAddModalOpen(false)}
            onAddProperty={(property) => addProperty.mutateAsync(property)}
          />
        </Stack>
      </Container>
    </Box>
  );
}

export default PropertiesPage;
