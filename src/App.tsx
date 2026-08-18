import { useState } from "react";
import { Routes, Route } from "react-router-dom";
import {
  Box,
  Container,
  Paper,
  ToggleButton,
  ToggleButtonGroup
} from "@mui/material";
import DashboardIcon from "@mui/icons-material/Dashboard";
import ViewCompactIcon from "@mui/icons-material/ViewCompact";
import MinimalPropertiesPage from "./pages/MinimalPropertiesPage";
import PropertiesPage from "./pages/PropertiesPage";
import PropertyDetailsPage from "./pages/PropertiesDetailsPage";

type AppVersion = "minimal" | "everything";

function PropertyDashboardRoute() {
  const [appVersion, setAppVersion] = useState<AppVersion>("everything");

  return (
    <Box sx={{ bgcolor: "background.default", minHeight: "100vh" }}>
      <Container maxWidth="xl" sx={{ pt: { xs: 2, md: 3 } }}>
        <Paper
          elevation={0}
          sx={{
            display: "inline-flex",
            border: "1px solid",
            borderColor: "divider",
            p: 0.5
          }}
        >
          <ToggleButtonGroup
            exclusive
            value={appVersion}
            onChange={(_, value: AppVersion | null) => {
              if (value) {
                setAppVersion(value);
              }
            }}
            aria-label="Choose dashboard version"
            size="small"
          >
            <ToggleButton value="minimal" aria-label="Minimal app version">
              <ViewCompactIcon sx={{ mr: 1 }} />
              Minimal
            </ToggleButton>
            <ToggleButton value="everything" aria-label="Everything app version">
              <DashboardIcon sx={{ mr: 1 }} />
              Everything
            </ToggleButton>
          </ToggleButtonGroup>
        </Paper>
      </Container>

      {appVersion === "minimal" ? <MinimalPropertiesPage /> : <PropertiesPage />}
    </Box>
  );
}

function App() {
  return (
    <Routes>
      <Route path="/" element={<PropertyDashboardRoute />} />

      <Route
        path="/properties/:id"
        element={<PropertyDetailsPage />}
      />
    </Routes>
  );
}

export default App;
