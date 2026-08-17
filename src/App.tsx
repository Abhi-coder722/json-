import { Routes, Route } from "react-router-dom";
import PropertiesPage from "./pages/PropertiesPage";
import PropertyDetailsPage from "./pages/PropertiesDetailsPage";

function App() {
  return (
    <Routes>
      <Route path="/" element={<PropertiesPage />} />

      <Route
        path="/properties/:id"
        element={<PropertyDetailsPage />}
      />
    </Routes>
  );
}

export default App;