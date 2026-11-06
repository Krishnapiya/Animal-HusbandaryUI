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
import DownloadIcon from "@mui/icons-material/Download";
import CloseIcon from "@mui/icons-material/Close";
import VerifiedIcon from "@mui/icons-material/Verified";
import Chip from "@mui/material/Chip";
import Stack from "@mui/material/Stack";
import { toast } from "material-react-toastify";
import {
  fetchPetShopCertificateBlob,
  downloadPetShopCertificate,
} from "../api-client/petShopRegistration";

const PetShopCertificatePreviewDialog = ({
  open,
  onClose,
  applicationId,
  certificateNumber,
  applicationNumber,
}) => {
  const [blobUrl, setBlobUrl] = useState(null);
  const [loading, setLoading] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    let activeUrl = null;

    const loadCertificate = async () => {
      if (!open || !applicationId) {
        return;
      }
      setLoading(true);
      setError(null);
      try {
        const blob = await fetchPetShopCertificateBlob(applicationId);
        activeUrl = URL.createObjectURL(blob);
        setBlobUrl(activeUrl);
      } catch (err) {
        console.error("Failed to load certificate preview:", err);
        setError(
          err?.response?.data?.message ||
            err.message ||
            "Unable to load certificate preview"
        );
      } finally {
        setLoading(false);
      }
    };

    loadCertificate();

    return () => {
      if (activeUrl) {
        URL.revokeObjectURL(activeUrl);
      }
      setBlobUrl(null);
    };
  }, [open, applicationId]);

  const handleDownload = async () => {
    if (!applicationId) return;
    setDownloading(true);
    try {
      const res = await downloadPetShopCertificate(
        applicationId,
        certificateNumber ? `${certificateNumber}.pdf` : undefined
      );
      if (res.isSuccess) {
        toast.success("Certificate downloaded successfully");
      } else {
        toast.error(res.message || "Failed to download certificate");
      }
    } catch (err) {
      console.error("Certificate download error:", err);
      toast.error("Failed to download certificate");
    } finally {
      setDownloading(false);
    }
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      fullWidth
      maxWidth="md"
      PaperProps={{
        sx: { height: "90vh", display: "flex", flexDirection: "column" },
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
        }}
      >
        <Stack direction="row" spacing={1.5} alignItems="center">
          <VerifiedIcon />
          <Typography variant="h6" component="div" sx={{ fontWeight: 600 }}>
            Certificate of Registration
          </Typography>
          {certificateNumber && (
            <Chip
              label={certificateNumber}
              size="small"
              sx={{
                backgroundColor: "#fff",
                color: "#1976d2",
                fontWeight: "bold",
                fontSize: "0.8rem",
              }}
            />
          )}
        </Stack>
        {applicationNumber && (
          <Typography variant="body2" sx={{ opacity: 0.9 }}>
            App No: {applicationNumber}
          </Typography>
        )}
      </DialogTitle>

      <DialogContent sx={{ p: 0, flex: 1, backgroundColor: "#f5f5f5" }}>
        {loading ? (
          <Box
            display="flex"
            flexDirection="column"
            alignItems="center"
            justifyContent="center"
            height="100%"
            gap={2}
          >
            <CircularProgress />
            <Typography variant="body2" color="text.secondary">
              Loading official certificate...
            </Typography>
          </Box>
        ) : error ? (
          <Box
            display="flex"
            flexDirection="column"
            alignItems="center"
            justifyContent="center"
            height="100%"
            p={4}
            textAlign="center"
            gap={2}
          >
            <Typography variant="h6" color="error">
              Unable to preview certificate
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {error}
            </Typography>
            <Button variant="outlined" onClick={handleDownload}>
              Try Direct Download
            </Button>
          </Box>
        ) : blobUrl ? (
          <iframe
            src={blobUrl}
            title="Certificate of Registration"
            width="100%"
            height="100%"
            style={{ border: "none" }}
          />
        ) : null}
      </DialogContent>

      <DialogActions sx={{ px: 3, py: 1.5, borderTop: "1px solid #e0e0e0" }}>
        <Button
          variant="contained"
          color="primary"
          startIcon={<DownloadIcon />}
          onClick={handleDownload}
          disabled={downloading || loading}
        >
          {downloading ? "Downloading..." : "Download Certificate"}
        </Button>
        <Button
          variant="outlined"
          color="inherit"
          startIcon={<CloseIcon />}
          onClick={onClose}
        >
          Close
        </Button>
      </DialogActions>
    </Dialog>
  );
};

PetShopCertificatePreviewDialog.propTypes = {
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  applicationId: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  certificateNumber: PropTypes.string,
  applicationNumber: PropTypes.string,
};

export default PetShopCertificatePreviewDialog;
