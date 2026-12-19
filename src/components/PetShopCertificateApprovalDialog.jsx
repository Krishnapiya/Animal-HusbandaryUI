import PropTypes from "prop-types";
import { useEffect, useState } from "react";
import Dialog from "@mui/material/Dialog";
import DialogTitle from "@mui/material/DialogTitle";
import DialogContent from "@mui/material/DialogContent";
import DialogActions from "@mui/material/DialogActions";
import Button from "@mui/material/Button";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import CircularProgress from "@mui/material/CircularProgress";
import Grid from "@mui/material/Grid";
import Paper from "@mui/material/Paper";
import Chip from "@mui/material/Chip";
import Stack from "@mui/material/Stack";
import Alert from "@mui/material/Alert";
import VerifiedIcon from "@mui/icons-material/Verified";
import CloseIcon from "@mui/icons-material/Close";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import PersonIcon from "@mui/icons-material/Person";
import StoreIcon from "@mui/icons-material/Store";
import PetsIcon from "@mui/icons-material/Pets";
import LocationOnIcon from "@mui/icons-material/LocationOn";
import CalendarTodayIcon from "@mui/icons-material/CalendarToday";
import {
  getPetShopCertificateDraftDetails,
  fetchPetShopCertificateDraftBlob,
} from "../api-client/petShopRegistration";

const PetShopCertificateApprovalDialog = ({
  open,
  onClose,
  onConfirm,
  row,
  generating,
}) => {
  const [blobUrl, setBlobUrl] = useState(null);
  const [loading, setLoading] = useState(false);
  const [draftDetails, setDraftDetails] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    let activeUrl = null;

    const loadDraft = async () => {
      if (!open || !row?.id) {
        return;
      }
      setLoading(true);
      setError(null);
      setDraftDetails(null);

      try {
        // 1. Fetch draft details
        const detailsRes = await getPetShopCertificateDraftDetails(row.id);
        if (detailsRes?.isSuccess) {
          setDraftDetails(detailsRes.data);
        }

        // 2. Fetch in-memory draft PDF blob
        const blob = await fetchPetShopCertificateDraftBlob(row.id);
        activeUrl = URL.createObjectURL(blob);
        setBlobUrl(activeUrl);
      } catch (err) {
        console.error("Failed to load draft certificate preview:", err);
        setError(
          err?.response?.data?.detail ||
            err?.response?.data?.message ||
            err.message ||
            "Unable to generate certificate preview"
        );
      } finally {
        setLoading(false);
      }
    };

    loadDraft();

    return () => {
      if (activeUrl) {
        URL.revokeObjectURL(activeUrl);
      }
      setBlobUrl(null);
      setDraftDetails(null);
    };
  }, [open, row?.id]);

  const proposedCertNo =
    draftDetails?.proposedCertificateNumber ||
    (draftDetails?.isAlreadyGenerated ? "ALREADY ISSUED" : "PROPOSED NUMBER");

  return (
    <Dialog
      open={open}
      onClose={() => !generating && onClose()}
      fullWidth
      maxWidth="lg"
      PaperProps={{
        sx: {
          height: "92vh",
          display: "flex",
          flexDirection: "column",
          borderRadius: 2,
          overflow: "hidden",
        },
      }}
    >
      <DialogTitle
        sx={{
          py: 1.5,
          px: 3,
          backgroundColor: "#1976d2",
          color: "#fff",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          flexWrap: "wrap",
          gap: 1,
        }}
      >
        <Stack direction="row" spacing={1.5} alignItems="center">
          <VerifiedIcon />
          <Typography variant="h6" component="div" sx={{ fontWeight: 600 }}>
            Certificate of Registration – Verification & Approval
          </Typography>
        </Stack>
        <Stack direction="row" spacing={1} alignItems="center">
          <Chip
            label={proposedCertNo}
            size="small"
            sx={{
              backgroundColor: "#fff",
              color: "#1976d2",
              fontWeight: 700,
              fontSize: "0.8rem",
            }}
          />
          {row?.applicationNumber && (
            <Chip
              label={`App: ${row.applicationNumber}`}
              size="small"
              sx={{
                backgroundColor: "rgba(255,255,255,0.2)",
                color: "#fff",
                fontWeight: 600,
                fontSize: "0.8rem",
              }}
            />
          )}
        </Stack>
      </DialogTitle>

      <DialogContent
        sx={{
          p: 2,
          flex: 1,
          display: "flex",
          flexDirection: "column",
          gap: 1.5,
          overflow: "hidden",
          backgroundColor: "#f8f9fa",
        }}
      >
        {/* Verification Summary Card */}
        <Paper
          elevation={0}
          sx={{
            p: 1.5,
            border: "1px solid #e0e0e0",
            borderRadius: 1.5,
            backgroundColor: "#fff",
          }}
        >
          <Grid container spacing={1.5}>
            <Grid item xs={12} sm={6} md={3}>
              <Stack direction="row" spacing={1} alignItems="center">
                <PersonIcon color="primary" fontSize="small" />
                <Box>
                  <Typography variant="caption" color="text.secondary">
                    Applicant / Owner Name
                  </Typography>
                  <Typography variant="body2" sx={{ fontWeight: 600 }}>
                    {draftDetails?.ownerName ||
                      (typeof row?.ownerName === "string"
                        ? row.ownerName
                        : row?.ownerName?.name) ||
                      "-"}
                  </Typography>
                </Box>
              </Stack>
            </Grid>

            <Grid item xs={12} sm={6} md={3}>
              <Stack direction="row" spacing={1} alignItems="center">
                <StoreIcon color="primary" fontSize="small" />
                <Box>
                  <Typography variant="caption" color="text.secondary">
                    Pet Shop Name
                  </Typography>
                  <Typography variant="body2" sx={{ fontWeight: 600 }}>
                    {draftDetails?.shopName ||
                      (typeof row?.shopName === "string"
                        ? row.shopName
                        : row?.shopName?.name) ||
                      "-"}
                  </Typography>
                </Box>
              </Stack>
            </Grid>

            <Grid item xs={12} sm={6} md={3}>
              <Stack direction="row" spacing={1} alignItems="center">
                <LocationOnIcon color="primary" fontSize="small" />
                <Box>
                  <Typography variant="caption" color="text.secondary">
                    District & Location
                  </Typography>
                  <Typography variant="body2" sx={{ fontWeight: 600 }}>
                    {draftDetails?.district ||
                      (typeof row?.district === "string"
                        ? row.district
                        : row?.district?.name) ||
                      "-"}
                  </Typography>
                </Box>
              </Stack>
            </Grid>

            <Grid item xs={12} sm={6} md={3}>
              <Stack direction="row" spacing={1} alignItems="center">
                <CalendarTodayIcon color="primary" fontSize="small" />
                <Box>
                  <Typography variant="caption" color="text.secondary">
                    Issue Date
                  </Typography>
                  <Typography variant="body2" sx={{ fontWeight: 600 }}>
                    {draftDetails?.issueDate || "-"}
                  </Typography>
                </Box>
              </Stack>
            </Grid>

            <Grid item xs={12} sm={6} md={6}>
              <Stack direction="row" spacing={1} alignItems="flex-start">
                <LocationOnIcon color="action" fontSize="small" sx={{ mt: 0.3 }} />
                <Box>
                  <Typography variant="caption" color="text.secondary">
                    Pet Shop Address
                  </Typography>
                  <Typography variant="body2">
                    {draftDetails?.shopAddress || "-"}
                  </Typography>
                </Box>
              </Stack>
            </Grid>

            <Grid item xs={12} sm={6} md={6}>
              <Stack direction="row" spacing={1} alignItems="flex-start">
                <PetsIcon color="action" fontSize="small" sx={{ mt: 0.3 }} />
                <Box>
                  <Typography variant="caption" color="text.secondary">
                    Permitted Animal Category / Species
                  </Typography>
                  <Typography variant="body2" sx={{ textTransform: "capitalize", fontWeight: 500 }}>
                    {draftDetails?.permittedAnimals || "-"}
                  </Typography>
                </Box>
              </Stack>
            </Grid>
          </Grid>

          <Alert severity="info" sx={{ mt: 1.5, py: 0.5, fontSize: "0.82rem" }}>
            Review the complete certificate below before final approval. Clicking{" "}
            <strong>APPROVE & GENERATE</strong> will atomically allocate the next official registration number, generate the permanent legal certificate, and publish it to the applicant portal.
          </Alert>
        </Paper>

        {/* PDF Preview Area */}
        <Box
          sx={{
            flex: 1,
            minHeight: 300,
            border: "1px solid #dcdcdc",
            borderRadius: 1.5,
            overflow: "hidden",
            position: "relative",
            backgroundColor: "#525659",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          {loading ? (
            <Stack direction="column" spacing={2} alignItems="center">
              <CircularProgress color="primary" />
              <Typography variant="body2" sx={{ color: "#fff" }}>
                Generating in-memory certificate preview...
              </Typography>
            </Stack>
          ) : error ? (
            <Paper sx={{ p: 4, textAlign: "center", maxWidth: 450 }}>
              <Typography variant="h6" color="error" gutterBottom>
                Unable to Load Certificate Preview
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                {error}
              </Typography>
              <Button variant="outlined" onClick={onClose}>
                Close
              </Button>
            </Paper>
          ) : blobUrl ? (
            <object
              data={blobUrl}
              type="application/pdf"
              width="100%"
              height="100%"
              style={{ border: "none" }}
            >
              <iframe
                src={blobUrl}
                title="Pet Shop Certificate Preview"
                width="100%"
                height="100%"
                style={{ border: "none" }}
              />
            </object>
          ) : null}
        </Box>
      </DialogContent>

      <DialogActions
        sx={{
          px: 3,
          py: 1.5,
          borderTop: "1px solid #e0e0e0",
          backgroundColor: "#fff",
          display: "flex",
          justifyContent: "space-between",
        }}
      >
        <Button
          variant="outlined"
          color="inherit"
          startIcon={<CloseIcon />}
          onClick={onClose}
          disabled={generating}
        >
          Cancel
        </Button>

        <Button
          variant="contained"
          color="success"
          startIcon={
            generating ? (
              <CircularProgress size={16} color="inherit" />
            ) : (
              <CheckCircleOutlineIcon />
            )
          }
          onClick={onConfirm}
          disabled={generating || loading || !blobUrl}
          sx={{ fontWeight: 600, px: 3 }}
        >
          {generating ? "Approving & Generating..." : "Approve & Generate"}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

PetShopCertificateApprovalDialog.propTypes = {
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  onConfirm: PropTypes.func.isRequired,
  row: PropTypes.object,
  generating: PropTypes.bool,
};

export default PetShopCertificateApprovalDialog;

