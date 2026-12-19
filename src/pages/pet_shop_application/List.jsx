import PropTypes from "prop-types";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import TableSortLabel from "@mui/material/TableSortLabel";
import { useState } from "react";
import HistoryIcon from "@mui/icons-material/History";
import PetShopStatusHistoryDialog from "../../components/PetShopStatusHistoryDialog";
import Button from "@mui/material/Button";
import VisibilityIcon from "@mui/icons-material/Visibility";
import DownloadIcon from "@mui/icons-material/Download";
import VerifiedIcon from "@mui/icons-material/Verified";
import IconButton from "@mui/material/IconButton";
import Tooltip from "@mui/material/Tooltip";
import Box from "@mui/material/Box";
import Stack from "@mui/material/Stack";
import Chip from "@mui/material/Chip";
import Typography from "@mui/material/Typography";
import CircularProgress from "@mui/material/CircularProgress";

import AssignmentIcon from "@mui/icons-material/Assignment";
import { toast } from "material-react-toastify";
import PetShopInspectionReportDialog from "../../components/PetShopInspectionReportDialog";
import PetShopCertificatePreviewDialog from "../../components/PetShopCertificatePreviewDialog";
import PetShopCertificateApprovalDialog from "../../components/PetShopCertificateApprovalDialog";
import {
  generatePetShopCertificate,
  downloadPetShopCertificate,
} from "../../api-client/petShopRegistration";

const normalizeStatusName = (value) => {
  const raw =
    typeof value === "string"
      ? value
      : value?.name ||
        value?.status ||
        value?.statusName ||
        value?.statusCode ||
        value?.currentStatus ||
        value?.applicationStatus ||
        value?.applicationStatusName ||
        value?.approvalStatus ||
        value?.value ||
        value?.code ||
        "";

  return String(raw)
    .trim()
    .replace(/[_\s-]+/g, " ")
    .replace(/\s+/g, " ")
    .toLowerCase();
};

const matchesStatus = (value, ...expected) => {
  const normalized = normalizeStatusName(value);
  return expected.some((status) => {
    const expectedNormalized = normalizeStatusName(status);
    return normalized === expectedNormalized || normalized.includes(expectedNormalized);
  });
};

const List = (props) => {
  const [historyApplicationId, setHistoryApplicationId] = useState("");
  const [reportDialogOpen, setReportDialogOpen] = useState(false);
  const [selectedReportRow, setSelectedReportRow] = useState(null);

  // Certificate state
  const [generatedCertificates, setGeneratedCertificates] = useState({});
  const [generatingId, setGeneratingId] = useState(null);
  const [downloadingId, setDownloadingId] = useState(null);
  const [confirmGenerateRow, setConfirmGenerateRow] = useState(null);
  const [previewCertRow, setPreviewCertRow] = useState(null);

  const handleOpenReportModal = (row) => {
    setSelectedReportRow(row);
    setReportDialogOpen(true);
  };

  const handlePromptGenerate = (row) => {
    setConfirmGenerateRow(row);
  };

  const handleConfirmGenerate = async () => {
    if (!confirmGenerateRow) return;
    const targetRow = confirmGenerateRow;
    setGeneratingId(targetRow.id);
    try {
      const res = await generatePetShopCertificate(targetRow.id);
      if (res?.isSuccess) {
        toast.success(
          `Certificate ${res.data?.certificateNumber || ""} generated successfully!`
        );
        setGeneratedCertificates((prev) => ({
          ...prev,
          [targetRow.id]: res.data,
        }));
        setConfirmGenerateRow(null);
        if (typeof props.handleRefreshTable === "function") {
          props.handleRefreshTable();
        }
      } else {
        toast.error(res?.message || "Failed to generate certificate");
      }
    } catch (err) {
      console.error("Error generating certificate:", err);
      toast.error(
        err?.response?.data?.message ||
          err?.message ||
          "Failed to generate certificate"
      );
    } finally {
      setGeneratingId(null);
    }
  };

  const handlePreviewCert = (row, certNumber) => {
    setPreviewCertRow({
      id: row.id,
      certificateNumber: certNumber,
      applicationNumber: row.applicationNumber,
    });
  };

  const handleDownloadCert = async (row, certNumber) => {
    setDownloadingId(row.id);
    try {
      const res = await downloadPetShopCertificate(
        row.id,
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
      setDownloadingId(null);
    }
  };

  return (
    <>
      <Table stickyHeader sx={{ minWidth: 650 }}>
        <TableHead>
          <TableRow>
            {props.tableColumns.map((col, index) => (
              <TableCell key={index}>
                <TableSortLabel
                  onClick={props.handleSortClick(col.attr)}
                  active={col.attr === props.sortAttributeDirection.attr}
                  direction={
                    col.attr === props.sortAttributeDirection.attr
                      ? props.sortAttributeDirection.direction
                      : "asc"
                  }
                >
                  {col.header}
                </TableSortLabel>
              </TableCell>
            ))}

            <TableCell align="center">View</TableCell>
            <TableCell align="center">History</TableCell>
            <TableCell align="center">Report</TableCell>
            <TableCell align="center">Certificate Generation</TableCell>
            <TableCell align="center">Actions</TableCell>
          </TableRow>
        </TableHead>

        <TableBody>
          {props.rows.map((row, index) => {
            const status = normalizeStatusName(
              row?.status ||
                row?.statusName ||
                row?.statusCode ||
                row?.currentStatus ||
                row?.applicationStatus ||
                row?.applicationStatusName ||
                row?.approvalStatus
            );
            const isInspectionDone =
              matchesStatus(
                status,
                "verified by cvo",
                "rejected by cvo",
                "application approved",
                "application rejected"
              ) || Boolean(row?.inspectionReport);

            return (
              <TableRow key={index}>
                {props.tableColumns.map((col, colIndex) => (
                  <TableCell key={colIndex}>
                    {typeof col.render === "function"
                      ? col.render(row)
                      : String(row[col.attr])}
                  </TableCell>
                ))}

                <TableCell align="center">
                  <Tooltip title="View Application">
                    <IconButton onClick={() => props.handleEditClick(row.id)}>
                      <VisibilityIcon />
                    </IconButton>
                  </Tooltip>
                </TableCell>
                <TableCell align="center">
                  <Tooltip title="View Status History">
                    <IconButton onClick={() => setHistoryApplicationId(row.id)}>
                      <HistoryIcon color="primary" />
                    </IconButton>
                  </Tooltip>
                </TableCell>
                <TableCell align="center">
                  <Tooltip title={isInspectionDone ? "View Inspection Report" : "No Inspection Report"}>
                    <span>
                      <IconButton
                        color={isInspectionDone ? "primary" : "default"}
                        disabled={!isInspectionDone}
                        onClick={() => handleOpenReportModal(row)}
                      >
                        <AssignmentIcon />
                      </IconButton>
                    </span>
                  </Tooltip>
                </TableCell>

                <TableCell align="center">
                  {(() => {
                    const statusCode = String(
                      row?.status?.statusCode || row?.statusCode || ""
                    ).toUpperCase();
                    const isApproved =
                      statusCode === "APPLICATION_APPROVED" ||
                      matchesStatus(status, "application approved", "approved");

                    const certData = generatedCertificates[row.id];
                    const certNumber = certData?.certificateNumber || row?.certificateNumber;
                    const hasCert = Boolean(
                      certData ||
                      row?.hasCertificate === true ||
                      (certNumber && typeof certNumber === "string" && certNumber.trim() !== "" && certNumber !== "null")
                    );

                    if (!isApproved) {
                      return (
                        <Typography variant="body2" color="text.secondary">
                          -
                        </Typography>
                      );
                    }

                    if (hasCert) {
                      return (
                        <Stack direction="column" spacing={0.5} alignItems="center">
                          {certNumber && (
                            <Chip
                              label={certNumber}
                              size="small"
                              color="primary"
                              variant="outlined"
                              sx={{
                                fontWeight: 700,
                                fontSize: "0.75rem",
                                height: "22px",
                              }}
                            />
                          )}
                          <Stack direction="row" spacing={0.5} justifyContent="center">
                            <Button
                              variant="outlined"
                              size="small"
                              color="info"
                              startIcon={<VisibilityIcon sx={{ fontSize: "15px !important" }} />}
                              sx={{
                                fontSize: "11px",
                                py: "2px",
                                px: "6px",
                                minWidth: "auto",
                              }}
                              onClick={() => handlePreviewCert(row, certNumber)}
                            >
                              PREVIEW
                            </Button>
                            <Button
                              variant="contained"
                              size="small"
                              color="primary"
                              startIcon={<DownloadIcon sx={{ fontSize: "15px !important" }} />}
                              sx={{
                                fontSize: "11px",
                                py: "2px",
                                px: "6px",
                                minWidth: "auto",
                              }}
                              disabled={downloadingId === row.id}
                              onClick={() => handleDownloadCert(row, certNumber)}
                            >
                              {downloadingId === row.id ? "..." : "DOWNLOAD"}
                            </Button>
                          </Stack>
                        </Stack>
                      );
                    }

                    return (
                      <Button
                        variant="contained"
                        color="primary"
                        size="small"
                        startIcon={
                          generatingId === row.id ? (
                            <CircularProgress size={14} color="inherit" />
                          ) : (
                            <VerifiedIcon sx={{ fontSize: "16px !important" }} />
                          )
                        }
                        sx={{
                          fontSize: "11px",
                          py: "4px",
                          px: "8px",
                          textTransform: "uppercase",
                          fontWeight: 600,
                          whiteSpace: "nowrap",
                        }}
                        disabled={generatingId === row.id}
                        onClick={() => handlePromptGenerate(row)}
                      >
                        {generatingId === row.id ? "GENERATING..." : "GENERATE CERTIFICATE"}
                      </Button>
                    );
                  })()}
                </TableCell>

                <TableCell align="center">
                  {(() => {
                    if (
                      matchesStatus(status, "submitted", "resubmitted")
                    ) {
                      return (
                        <Button
                          variant="contained"
                          color="success"
                          size="small"
                          onClick={() => props.handleForwardClick(row.id)}
                        >
                          FORWARD
                        </Button>
                      );
                    }

                    if (
                      matchesStatus(
                        status,
                        "forwarded to cvo",
                        "inspection scheduled"
                      )
                    ) {
                      return (
                        <Button
                          variant="contained"
                          size="small"
                          disabled
                          sx={{
                            "&.Mui-disabled": {
                              backgroundColor: "#e0e0e0",
                              color: "#757575",
                              opacity: 0.7,
                              boxShadow: "none",
                            },
                          }}
                        >
                          FORWARDED TO CVO
                        </Button>
                      );
                    }

                    if (
                      matchesStatus(
                        status,
                        "verified by cvo",
                        "rejected by cvo"
                      )
                    ) {
                      return (
                        <Box display="flex" gap={1} justifyContent="center" flexWrap="wrap">
                          <Button
                            variant="outlined"
                            color="info"
                            size="small"
                            onClick={() => handleOpenReportModal(row)}
                          >
                            VIEW REPORT
                          </Button>

                          <Button
                            variant="contained"
                            color="success"
                            size="small"
                            onClick={() => props.handleApproveClick(row.id)}
                          >
                            APPROVE
                          </Button>

                          <Button
                            variant="contained"
                            color="error"
                            size="small"
                            onClick={() => props.handleRejectClick(row.id)}
                          >
                            REJECT
                          </Button>
                        </Box>
                      );
                    }

                    if (status === "application approved") {
                      return (
                        <Button
                          variant="contained"
                          color="success"
                          size="small"
                          disabled
                        >
                          APPROVED
                        </Button>
                      );
                    }

                    if (status === "application rejected") {
                      return (
                        <Button
                          variant="contained"
                          color="error"
                          size="small"
                          disabled
                        >
                          REJECTED
                        </Button>
                      );
                    }

                    return null;
                  })()}
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>

     <PetShopStatusHistoryDialog
        applicationId={historyApplicationId}
        setApplicationId={setHistoryApplicationId}
      />
      <PetShopInspectionReportDialog
        open={reportDialogOpen}
        onClose={() => {
          setReportDialogOpen(false);
          setSelectedReportRow(null);
        }}
        applicationId={selectedReportRow?.id}
        applicationNumber={selectedReportRow?.applicationNumber}
      />

      {/* Certificate Preview Dialog */}
      <PetShopCertificatePreviewDialog
        open={Boolean(previewCertRow)}
        onClose={() => setPreviewCertRow(null)}
        applicationId={previewCertRow?.id}
        certificateNumber={previewCertRow?.certificateNumber}
        applicationNumber={previewCertRow?.applicationNumber}
      />

      {/* Generate Certificate Approval & Preview Modal */}
      <PetShopCertificateApprovalDialog
        open={Boolean(confirmGenerateRow)}
        onClose={() => !generatingId && setConfirmGenerateRow(null)}
        onConfirm={handleConfirmGenerate}
        row={confirmGenerateRow}
        generating={Boolean(generatingId)}
      />
    </>
  );
};

List.propTypes = {
  alertString: PropTypes.string,
  api_url: PropTypes.string,
  handleEditClick: PropTypes.func,
  handleRefreshTable: PropTypes.func,
  handleSortClick: PropTypes.func,
  rows: PropTypes.array,
  handleForwardClick: PropTypes.func,
  sortAttributeDirection: PropTypes.object,
  tableColumns: PropTypes.array,
  canEdit: PropTypes.bool,
  canDelete: PropTypes.bool,
  handleApproveClick: PropTypes.func,
handleRejectClick: PropTypes.func,
};

export default List;