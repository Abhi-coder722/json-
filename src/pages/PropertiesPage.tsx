import {
  useMutation,
  useQuery,
  useQueryClient
} from "@tanstack/react-query";
import {
  Alert,
  Box,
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
  TextField,
  Typography
} from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import TuneIcon from "@mui/icons-material/Tune";
import HomeWorkIcon from "@mui/icons-material/HomeWork";


import PropertyList from "../components/PropertyList";
import { getProperties, updateFavorite } from "../api/useProperties";
import { useState } from "react";

function PropertiesPage() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [sort, setSort] = useState("none");

  const {
    data: properties = [],
    isLoading,
    isError
  } = useQuery({
    queryKey: ["properties"],
    queryFn: getProperties
  });

  const favoriteMutation = useMutation({
    mutationFn: updateFavorite,

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["properties"]
      });
    }
  });

  const filteredProperties = properties.filter(
    (property) => {
      const title = property.title ?? "";
      const city = property.city ?? "";
      const matchesSearch =
        title
          .toLowerCase()
          .includes(search.toLowerCase()) ||
        city
          .toLowerCase()
          .includes(search.toLowerCase());

      const matchesStatus =
        status === "all" ||
        property.status === status;

      return matchesSearch && matchesStatus;
    }
  );

  const visibleProperties = [...filteredProperties];

  if (sort === "price-asc") {
    visibleProperties.sort(
      (a, b) => (a.price ?? 0) - (b.price ?? 0)
    );
  }

  if (sort === "price-desc") {
    visibleProperties.sort(
      (a, b) => (b.price ?? 0) - (a.price ?? 0)
    );
  }

  const availableCount = properties.filter(
    (property) => property.status === "available"
  ).length;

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
                </Select>
              </FormControl>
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
            </Stack>
          </Paper>

          <PropertyList
            properties={visibleProperties}
            onToggleFavorite={(property) =>
              favoriteMutation.mutate(property)
            }
          />
        </Stack>
      </Container>
    </Box>
  );
}

export default PropertiesPage;
