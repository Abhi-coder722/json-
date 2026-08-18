import { useState } from "react";
import {
  Alert,
  Button,
  Dialog,
  DialogContent,
  DialogTitle,
  FormControl,
  IconButton,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  TextField,
  Typography
} from "@mui/material";
import AddHomeIcon from "@mui/icons-material/AddHome";
import CloseIcon from "@mui/icons-material/Close";
import type { NewProperty } from "../api/useProperties";
import type { PropertyStatus } from "../types/property";

interface AddPropertyFormProps {
  isSubmitting: boolean;
  open: boolean;
  onClose: () => void;
  onAddProperty: (property: NewProperty) => Promise<unknown>;
}

const defaultImage = "https://images.unsplash.com/photo-1560518883-ce09059eeffa";

function AddPropertyForm({
  isSubmitting,
  open,
  onClose,
  onAddProperty
}: AddPropertyFormProps) {
  const [title, setTitle] = useState("");
  const [city, setCity] = useState("");
  const [price, setPrice] = useState("");
  const [bedrooms, setBedrooms] = useState("");
  const [size, setSize] = useState("");
  const [status, setStatus] = useState<PropertyStatus>("available");
  const [image, setImage] = useState(defaultImage);
  const [message, setMessage] = useState<string | null>(null);

  const resetForm = () => {
    setTitle("");
    setCity("");
    setPrice("");
    setBedrooms("");
    setSize("");
    setStatus("available");
    setImage(defaultImage);
    setMessage(null);
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setMessage(null);

    await onAddProperty({
      title,
      city,
      price: Number(price),
      bedrooms: Number(bedrooms),
      size: Number(size),
      status,
      favorite: false,
      image
    });

    resetForm();
    onClose();
  };

  return (
    <Dialog
      open={open}
      onClose={isSubmitting ? undefined : onClose}
      fullWidth
      maxWidth="md"
      slotProps={{
        paper: {
          sx: { borderRadius: 2 }
        }
      }}
    >
      <DialogTitle>
        <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
          <AddHomeIcon color="primary" />
          <Typography variant="h2" sx={{ flexGrow: 1, fontSize: 24 }}>
            Add property
          </Typography>
          <IconButton
            aria-label="Close add property modal"
            onClick={onClose}
            disabled={isSubmitting}
          >
            <CloseIcon />
          </IconButton>
        </Stack>
      </DialogTitle>

      <DialogContent>
        <Stack
          component="form"
          spacing={2.5}
          onSubmit={handleSubmit}
          sx={{ pt: 1, pb: 1 }}
        >
        {message && <Alert severity="success">{message}</Alert>}

        <Stack direction={{ xs: "column", md: "row" }} spacing={2}>
          <TextField
            required
            fullWidth
            label="Title"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
          />
          <TextField
            required
            fullWidth
            label="City"
            value={city}
            onChange={(event) => setCity(event.target.value)}
          />
        </Stack>

        <Stack direction={{ xs: "column", md: "row" }} spacing={2}>
          <TextField
            required
            fullWidth
            label="Price"
            type="number"
            value={price}
            onChange={(event) => setPrice(event.target.value)}
          />
          <TextField
            required
            fullWidth
            label="Bedrooms"
            type="number"
            value={bedrooms}
            onChange={(event) => setBedrooms(event.target.value)}
          />
          <TextField
            required
            fullWidth
            label="Size"
            type="number"
            value={size}
            onChange={(event) => setSize(event.target.value)}
          />
        </Stack>

        <Stack direction={{ xs: "column", md: "row" }} spacing={2}>
          <FormControl fullWidth>
            <InputLabel id="new-property-status-label">Status</InputLabel>
            <Select
              labelId="new-property-status-label"
              label="Status"
              value={status}
              onChange={(event) => setStatus(event.target.value as PropertyStatus)}
            >
              <MenuItem value="available">Available</MenuItem>
              <MenuItem value="reserved">Reserved</MenuItem>
              <MenuItem value="sold">Sold</MenuItem>
            </Select>
          </FormControl>
          <TextField
            required
            fullWidth
            label="Image URL"
            value={image}
            onChange={(event) => setImage(event.target.value)}
          />
        </Stack>

        <Button
          type="submit"
          variant="contained"
          startIcon={<AddHomeIcon />}
          disabled={isSubmitting}
          sx={{ alignSelf: { xs: "stretch", sm: "flex-start" } }}
        >
          {isSubmitting ? "Adding..." : "Add property"}
        </Button>
        </Stack>
      </DialogContent>
    </Dialog>
  );
}

export default AddPropertyForm;
