import DataTable from "../../components/page_builder/DataTable";
import FormDialog from "../../components/page_builder/FormDialog";
import Form from "./Form";
import Filter from "./Filter";
import List from "./List";
import { scheduleInspection, uploadInspectionReport, downloadPetShopInspectionReportFormat } from "../../api-client/petShopRegistration";
import UploadInspectionReportForm from "./UploadInspectionReportForm";
import { useAuthz } from "../../context/AuthzContext";
import {
  PET_SHOP_REGISTRATION_APPLICATION_API_URL,
  PET_SHOP_FORWARDED_APPLICATION_LIST_URL,
} from "../../config/endpoints";
import {
  PET_SHOP_FORWARDED_APPLICATION_PATH,
} from "../../config/routes";
import useCan from "../../hooks/useCan";
import { useState } from "react";
import { toast } from "material-react-toastify";
import Dialog from "@mui/material/Dialog";
import DialogTitle from "@mui/material/DialogTitle";
import Tabs from "@mui/material/Tabs";
import Tab from "@mui/material/Tab";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import DownloadIcon from "@mui/icons-material/Download";
import ScheduleInspectionForm from "./ScheduleInspectionForm";

const PetShopApplicationPage = () => {
  const [selectedStatus, setSelectedStatus] = useState("");
  const { can } = useAuthz();
  const [openScheduleDialog, setOpenScheduleDialog] = useState(false);
const [selectedApplicationId, setSelectedApplicationId] = useState(null);
const [openReportDialog, setOpenReportDialog] = useState(false);
const [selectedReportApplicationId, setSelectedReportApplicationId] =
  useState(null);
const [listRefreshKey, setListRefreshKey] = useState(0);
const [downloadingFormat, setDownloadingFormat] = useState(false);

const handleDownloadReportFormat = async () => {
  try {
    setDownloadingFormat(true);
    const response = await downloadPetShopInspectionReportFormat();
    if (!response?.isSuccess) {
      toast.error(response?.message || "Failed to download report format");
      return;
    }
    toast.success("Pet Shop Inspection Report Format downloaded");
  } catch (error) {
    console.error(error);
    toast.error("Failed to download report format");
  } finally {
    setDownloadingFormat(false);
  }
};

const handleScheduleInspection = (id) => {
  setSelectedApplicationId(id);
  setOpenScheduleDialog(true);
};

const handleCloseScheduleDialog = () => {
  setOpenScheduleDialog(false);
  setSelectedApplicationId(null);
};
const handleInspectionSubmit = async (inspectionData) => {
  try {
    const response = await scheduleInspection({
      applicationId: inspectionData.applicationId,
      inspectionDate: inspectionData.inspectionDate,
      inspectionRemarks: inspectionData.remarks || inspectionData.inspectionRemarks,
      inspectionDateVisible: Boolean(inspectionData.inspectionDateVisible),
    });

    if (!response?.isSuccess) {
      toast.error(
        response?.data?.message ||
          response?.data?.detail ||
          "Unable to schedule inspection"
      );
      return;
    }

    toast.success("Inspection scheduled");
    handleCloseScheduleDialog();
    setListRefreshKey((current) => current + 1);
  } catch (error) {
    console.error(error);
    toast.error("Unable to schedule inspection");
  }
};
const handleUploadReport = (id) => {
  setSelectedReportApplicationId(id);
  setOpenReportDialog(true);
};

const handleCloseReportDialog = () => {
  setOpenReportDialog(false);
  setSelectedReportApplicationId(null);
};

const handleReportSubmit = async (reportData) => {
  try {
    const response = await uploadInspectionReport({
      applicationId: reportData.applicationId,
      reportFile: reportData.reportFile,
      remarks: reportData.remarks,
      recommendation: reportData.recommendation,
    });

    if (!response?.isSuccess) {
      const message =
        response?.data?.resultString ||
        response?.data?.message ||
        response?.data?.detail ||
        response?.data?.error ||
        "Failed to upload inspection report";
      toast.error(message);
      return;
    }

    handleCloseReportDialog();
    setListRefreshKey((current) => current + 1);
  } catch (error) {
    console.error(error);
    toast.error(
      error?.response?.data?.message ||
        error?.response?.data?.detail ||
        error?.message ||
        "Failed to upload inspection report"
    );
  }
};

const {
  canList,
  canSave,
  canEdit,
  canDelete,
} = useCan(PET_SHOP_FORWARDED_APPLICATION_PATH);

  const tableColumns = [
  { attr: "applicationNumber", header: "Application No" },

  { attr: "entityType", header: "Entity Type" },

  { attr: "applicationKind", header: "Application Type" },

  {
    header: "Status",
    render: (row) => row.status?.name || "-",
  },

  {
    header: "District",
    render: (row) => row.district?.name || "-",
  },
];

return (
  <>
  <Box sx={{ borderBottom: 1, borderColor: "divider", mb: 2 }}>
  <Tabs
    value={selectedStatus}
    onChange={(e, value) => setSelectedStatus(value)}
    variant="scrollable"
    scrollButtons="auto"
  >
    <Tab label="All" value="" />

    <Tab
      label="Forwarded to CVO"
      value="FORWARDED_TO_CVO"
    />

    <Tab
      label="Inspection Scheduled"
      value="INSPECTION_SCHEDULED"
    />

    <Tab
      label="Verified by CVO"
      value="VERIFIED_BY_CVO"
    />

    <Tab
      label="Rejected by CVO"
      value="REJECTED_BY_CVO"
    />

    <Tab
      label="Resubmitted"
      value="RESUBMITTED"
    />
  </Tabs>
</Box>
    <DataTable
      api_url={PET_SHOP_REGISTRATION_APPLICATION_API_URL}
      list_url={PET_SHOP_FORWARDED_APPLICATION_LIST_URL}
      selectedStatus={selectedStatus}
      refreshKey={listRefreshKey}
      alertString="Pet Shop Registration"
      tableColumns={tableColumns}
      includeFilter={canList}
      disableAdd={!canSave}
      pageTitle="Pet Shop Registration"
      canList={canList}
      canEdit={canEdit}
      canDelete={canDelete}
      canExport={can(PET_SHOP_FORWARDED_APPLICATION_PATH, "export")}
      handleScheduleInspection={handleScheduleInspection}
      handleUploadReport={handleUploadReport}
      extraToolbarActions={
        <Button
          variant="contained"
          color="primary"
          size="small"
          startIcon={
            <DownloadIcon
              sx={{
                fontSize: "16px !important",
                width: 16,
                height: 16,
              }}
            />
          }
          onClick={handleDownloadReportFormat}
          disabled={downloadingFormat}
          sx={{
            height: 33,
            px: { xs: 1, sm: 1.5 },
            py: 0.5,
            fontSize: "11.5px",
            lineHeight: 1.2,
            fontWeight: 600,
            whiteSpace: "nowrap",
            textTransform: "none",
            borderRadius: 1.5,
            alignSelf: "center",
            my: "auto",
            flexShrink: 0,
          }}
        >
          {downloadingFormat ? "DOWNLOADING..." : "DOWNLOAD REPORT FORMAT"}
        </Button>
      }
    >
      <Filter />

      <FormDialog maxWidth="md">
        <Form />
      </FormDialog>

      <List />
    </DataTable>

    <Dialog
      open={openScheduleDialog}
      onClose={handleCloseScheduleDialog}
      maxWidth="sm"
      fullWidth
    >
      <DialogTitle>Schedule Inspection</DialogTitle>
<ScheduleInspectionForm
  applicationId={selectedApplicationId}
  onClose={handleCloseScheduleDialog}
  onSubmit={handleInspectionSubmit}
/>
    </Dialog>
    <Dialog
  open={openReportDialog}
  onClose={handleCloseReportDialog}
  maxWidth="sm"
  fullWidth
>
  <DialogTitle>
    Upload Inspection Report
  </DialogTitle>

  <UploadInspectionReportForm
    applicationId={selectedReportApplicationId}
    onClose={handleCloseReportDialog}
    onSubmit={handleReportSubmit}
  />
</Dialog>
  </>
);
};

export default PetShopApplicationPage;