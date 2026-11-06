import PropTypes from "prop-types";
import { useState } from "react";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import TableSortLabel from "@mui/material/TableSortLabel";
import PetShopStatusHistoryDialog from "../../components/PetShopStatusHistoryDialog";
import VisibilityIcon from "@mui/icons-material/Visibility";
import DownloadIcon from "@mui/icons-material/Download";
import IconButton from "@mui/material/IconButton";
import Tooltip from "@mui/material/Tooltip";
import HistoryIcon from "@mui/icons-material/History";
import ReplayIcon from "@mui/icons-material/Replay";
import Button from "@mui/material/Button";
import Chip from "@mui/material/Chip";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { toast } from "material-react-toastify";
import PetShopCertificatePreviewDialog from "../../components/PetShopCertificatePreviewDialog";
import { downloadPetShopCertificate } from "../../api-client/petShopRegistration";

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

const List = (props) => {
  const [historyApplicationId, setHistoryApplicationId] = useState("");
  const [previewCertRow, setPreviewCertRow] = useState(null);
  const [downloadingId, setDownloadingId] = useState(null);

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

          <TableCell align="center">
            View
          </TableCell>
 <TableCell align="center">
            History 
          </TableCell>
          <TableCell align="center">
            Certificate
          </TableCell>
          <TableCell align="center">
    Resubmit
</TableCell>
        </TableRow>
      </TableHead>

      <TableBody>

        {props.rows.map((row, index) => (

          <TableRow key={index}>
            {(() => {
              const status = normalizeStatusName(
                row?.status ||
                  row?.statusName ||
                  row?.statusCode ||
                  row?.currentStatus ||
                  row?.applicationStatus ||
                  row?.applicationStatusName ||
                  row?.approvalStatus
              );
              const isResubmittable = status.includes("rejected");

              return (
                <>
            

            {props.tableColumns.map((col, colIndex) => (
              <TableCell key={colIndex}>
                {typeof col.render === "function"
                  ? col.render(row)
                  : String(row[col.attr] || "-")}
              </TableCell>
            ))}

            <TableCell align="center">
              <Tooltip title="View">
                <IconButton
                  onClick={() => props.handleEditClick(row.id)}
                >
                  <VisibilityIcon />
                </IconButton>
              </Tooltip>
            </TableCell>
            <TableCell align="center">
  <Tooltip title="History">
    <IconButton
      onClick={() => setHistoryApplicationId(row.id)}
    >
      <HistoryIcon color="primary" />
    </IconButton>
  </Tooltip>
</TableCell>

<TableCell align="center">
  {(() => {
    const isApproved = status.includes("approved");
    const certNumber = row?.certificateNumber;
    const hasCert = Boolean(row?.hasCertificate || certNumber);

    if (hasCert) {
      return (
        <Stack direction="column" spacing={0.5} alignItems="center">
          {certNumber && (
            <Chip
              label={certNumber}
              size="small"
              color="success"
              variant="outlined"
              sx={{ fontWeight: 700, fontSize: "0.75rem", height: "22px" }}
            />
          )}
          <Stack direction="row" spacing={0.5} justifyContent="center">
            <Button
              variant="outlined"
              size="small"
              color="info"
              startIcon={<VisibilityIcon sx={{ fontSize: "15px !important" }} />}
              sx={{ fontSize: "11px", py: "2px", px: "6px", minWidth: "auto" }}
              onClick={() => handlePreviewCert(row, certNumber)}
            >
              PREVIEW
            </Button>
            <Button
              variant="contained"
              size="small"
              color="primary"
              startIcon={<DownloadIcon sx={{ fontSize: "15px !important" }} />}
              sx={{ fontSize: "11px", py: "2px", px: "6px", minWidth: "auto" }}
              disabled={downloadingId === row.id}
              onClick={() => handleDownloadCert(row, certNumber)}
            >
              {downloadingId === row.id ? "..." : "DOWNLOAD"}
            </Button>
          </Stack>
        </Stack>
      );
    }

    if (isApproved) {
      return (
        <Chip
          label="Certificate not yet generated"
          size="small"
          color="warning"
          variant="outlined"
          sx={{ fontSize: "0.75rem", height: "22px" }}
        />
      );
    }

    return (
      <Typography variant="body2" color="text.secondary">
        -
      </Typography>
    );
  })()}
</TableCell>
<TableCell align="center">

  {isResubmittable ? (

        <Button
            variant="contained"
            color="warning"
            size="small"
            startIcon={<ReplayIcon />}
            onClick={() => props.handleResubmitClick(row)}
        >
            Resubmit
        </Button>

    ) : status === "resubmitted" ? (

        <Chip
            icon={<ReplayIcon />}
            label="Resubmitted"
            color="info"
            variant="outlined"
            sx={{
                opacity: 0.6,
                fontWeight: 600,
            }}
        />

    ) : null}

</TableCell>

                </>
              );
            })()}
          </TableRow>

        ))}

      </TableBody>
    </Table>
     <PetShopStatusHistoryDialog
      applicationId={historyApplicationId}
      setApplicationId={setHistoryApplicationId}
    />
    <PetShopCertificatePreviewDialog
      open={Boolean(previewCertRow)}
      onClose={() => setPreviewCertRow(null)}
      applicationId={previewCertRow?.id}
      certificateNumber={previewCertRow?.certificateNumber}
      applicationNumber={previewCertRow?.applicationNumber}
    />
    </>
  );
};

List.propTypes = {
  rows: PropTypes.array,
  tableColumns: PropTypes.array,
  handleEditClick: PropTypes.func,
  handleSortClick: PropTypes.func,
  sortAttributeDirection: PropTypes.object,
  handleResubmitClick: PropTypes.func,
};

export default List;