import PropTypes from "prop-types";
import { useState } from "react";
import Box from "@mui/material/Box";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import Typography from "@mui/material/Typography";
import Stack from "@mui/material/Stack";
import Chip from "@mui/material/Chip";
import Grid from "@mui/material/Grid";
import Button from "@mui/material/Button";
import Alert from "@mui/material/Alert";
import AlertTitle from "@mui/material/AlertTitle";
import VerifiedIcon from "@mui/icons-material/Verified";
import VisibilityIcon from "@mui/icons-material/Visibility";
import DownloadIcon from "@mui/icons-material/Download";
import { toast } from "material-react-toastify";
import PetShopCertificatePreviewDialog from "./PetShopCertificatePreviewDialog";
import { downloadPetShopCertificate } from "../api-client/petShopRegistration";

const formatDate = (dateStr) => {
  if (!dateStr) return "-";
  try {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return String(dateStr);
    return d.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  } catch {
    return String(dateStr);
  }
};

const calculateValidity = (issueDateStr) => {
  if (!issueDateStr) return "5 Years from date of issue";
  try {
    const d = new Date(issueDateStr);
    if (isNaN(d.getTime())) return "5 Years from date of issue";
    d.setFullYear(d.getFullYear() + 5);
    return `Valid until ${d.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    })} (5 Years)`;
  } catch {
    return "5 Years from date of issue";
  }
};

const PetShopCertificateCard = ({
  applicationId,
  applicationNumber,
  applicationStatus,
  certificateData,
}) => {
  const [previewOpen, setPreviewOpen] = useState(false);
  const [downloading, setDownloading] = useState(false);

  const normalizedStatus = String(
    applicationStatus?.name ||
      applicationStatus?.statusCode ||
      applicationStatus ||
      ""
  ).toLowerCase();

  const isApproved =
    normalizedStatus.includes("approved") ||
    normalizedStatus.includes("application_approved");

  if (!isApproved) {
    return null;
  }

  const certNumber =
    certificateData?.certificateNumber ||
    certificateData?.certificate_number ||
    null;
  const issueDate =
    certificateData?.issueDate ||
    certificateData?.issue_date ||
    certificateData?.certificateIssueDate ||
    null;
  const hasCertificate = Boolean(
    certNumber || certificateData?.hasCertificate
  );

  const handleDownload = async () => {
    if (!applicationId) return;
    setDownloading(true);
    try {
      const res = await downloadPetShopCertificate(
        applicationId,
        certNumber ? `${certNumber}.pdf` : undefined
      );
      if (res?.isSuccess) {
        toast.success("Certificate downloaded successfully");
      } else {
        toast.error(res?.message || "Failed to download certificate");
      }
    } catch (err) {
      console.error("Certificate download error:", err);
      toast.error("Failed to download certificate");
    } finally {
      setDownloading(false);
    }
  };

  return (
    <Box sx={{ mt: 3, mb: 2 }}>
      {hasCertificate ? (
        <Card
          sx={{
            border: "2px solid #2e7d32",
            borderRadius: 2,
            backgroundColor: "#f8fbf8",
            boxShadow: 2,
          }}
        >
          <CardContent sx={{ p: 3 }}>
            <Stack
              direction={{ xs: "column", sm: "row" }}
              justifyContent="space-between"
              alignItems={{ xs: "flex-start", sm: "center" }}
              spacing={2}
              sx={{ pb: 2, borderBottom: "1px solid #e0e0e0" }}
            >
              <Stack direction="row" spacing={1.5} alignItems="center">
                <VerifiedIcon sx={{ color: "#2e7d32", fontSize: 32 }} />
                <Box>
                  <Typography
                    variant="h6"
                    sx={{ fontWeight: 700, color: "#1b5e20" }}
                  >
                    Certificate of Registration (Form II)
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    Issued under Kerala Prevention of Cruelty to Animals (Pet
                    Shop) Rules
                  </Typography>
                </Box>
              </Stack>
              {certNumber && (
                <Chip
                  label={certNumber}
                  color="success"
                  sx={{
                    fontWeight: 700,
                    fontSize: "0.9rem",
                    px: 1,
                    py: 2,
                  }}
                />
              )}
            </Stack>

            <Grid container spacing={2} sx={{ mt: 1 }}>
              <Grid item xs={12} sm={4}>
                <Typography variant="caption" color="text.secondary">
                  Registration / Certificate No.
                </Typography>
                <Typography variant="body1" sx={{ fontWeight: 600 }}>
                  {certNumber || "-"}
                </Typography>
              </Grid>

              <Grid item xs={12} sm={4}>
                <Typography variant="caption" color="text.secondary">
                  Date of Issue
                </Typography>
                <Typography variant="body1" sx={{ fontWeight: 600 }}>
                  {formatDate(issueDate)}
                </Typography>
              </Grid>

              <Grid item xs={12} sm={4}>
                <Typography variant="caption" color="text.secondary">
                  Validity Period
                </Typography>
                <Typography variant="body1" sx={{ fontWeight: 600 }}>
                  {calculateValidity(issueDate)}
                </Typography>
              </Grid>
            </Grid>

            <Stack
              direction="row"
              spacing={2}
              justifyContent="flex-end"
              sx={{ mt: 3 }}
            >
              <Button
                variant="outlined"
                color="primary"
                startIcon={<VisibilityIcon />}
                onClick={() => setPreviewOpen(true)}
              >
                Preview Certificate
              </Button>
              <Button
                variant="contained"
                color="success"
                startIcon={<DownloadIcon />}
                disabled={downloading}
                onClick={handleDownload}
              >
                {downloading ? "Downloading..." : "Download Certificate"}
              </Button>
            </Stack>
          </CardContent>
        </Card>
      ) : (
        <Alert severity="info" sx={{ borderRadius: 2 }}>
          <AlertTitle sx={{ fontWeight: 600 }}>Certificate not yet generated</AlertTitle>
          Application Approved. The official Certificate of Registration has not yet been generated
          by the authority. Once generated and published, it will be available for preview
          and download here.
        </Alert>
      )}

      <PetShopCertificatePreviewDialog
        open={previewOpen}
        onClose={() => setPreviewOpen(false)}
        applicationId={applicationId}
        certificateNumber={certNumber}
        applicationNumber={applicationNumber}
      />
    </Box>
  );
};

PetShopCertificateCard.propTypes = {
  applicationId: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  applicationNumber: PropTypes.string,
  applicationStatus: PropTypes.oneOfType([PropTypes.string, PropTypes.object]),
  certificateData: PropTypes.object,
};

export default PetShopCertificateCard;
