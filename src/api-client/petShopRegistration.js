import { PET_SHOP_REGISTRATION_DRAFT_URL, PET_SHOP_REGISTRATION_STEP1_URL, PET_SHOP_REGISTRATION_STEP2_URL,DOCUMENT_TYPE_LIST_URL } from "../config/endpoints";
import { addItem, getItemList, editSingleItem, addFormDataItem } from "./apiCall";
import { BASE_API_URL } from "./apiCall";
import { callApi } from "./client";
import { getHeader } from "../utils";
import {
  REGISTRATION_INSPECTION_API_URL,
  PET_SHOP_INSPECTION_REPORT_FORMAT_DOWNLOAD_URL,
  PET_SHOP_CERTIFICATE_GENERATE_URL,
  PET_SHOP_CERTIFICATE_PREVIEW_URL,
  PET_SHOP_CERTIFICATE_DOWNLOAD_URL,
  PET_SHOP_CERTIFICATE_DETAILS_URL,
  PET_SHOP_MY_CERTIFICATE_URL,
  PET_SHOP_CERTIFICATE_DRAFT_DETAILS_URL,
  PET_SHOP_CERTIFICATE_DRAFT_PREVIEW_URL,
} from "../config/endpoints";
import axios from "axios";
export const getPetShopRegistrationDraft = async () => {
  return getItemList(PET_SHOP_REGISTRATION_DRAFT_URL);
};

export const savePetShopRegistrationStep1 = async (payload) => {
  return addItem(PET_SHOP_REGISTRATION_STEP1_URL, { payLoad: payload });
};
export const savePetShopRegistrationStep2 = async (payload) => {
  return addItem(PET_SHOP_REGISTRATION_STEP2_URL, {   payLoad: payload,  } );};

export const updatePetShopRegistrationStep2 = async (payload) => {
  return editSingleItem( PET_SHOP_REGISTRATION_STEP2_URL,{ payLoad: payload, }); };

export const getPetShopFacility = async (petShopDetailId) => {
  return getItemList(`/petshop/auth/master/pet-shop-facility/draft/${petShopDetailId}`);};

  export const savePetShopProposedAnimal = async (payload) => {
    return addItem( "/petshop/auth/awb/pet-shop-proposed-animal/save", { payLoad: payload,  } );};

    export const getAnimalSpeciesDropdown = async () => {
  return getItemList("/admin/auth/master/animal-species/list/all", { pageNo: 0, pageSize: 500 });
};

export const getAnimalSpeciesBreeds = async (speciesId) => {
  return getItemList(`/admin/auth/master/animal-species/${speciesId}/breeds`);
};

export const getPetShopProposedAnimals = async (applicationId) => {
  return getItemList( `/petshop/auth/awb/pet-shop-proposed-animal/draft/${applicationId}` );};
export const updatePetShopProposedAnimal = async ( payload) => {
  return editSingleItem( "/petshop/auth/awb/pet-shop-proposed-animal/save", {   payLoad: payload, } );};

export const getDocumentTypes = () =>
  getItemList(DOCUMENT_TYPE_LIST_URL, { pageNo: 0, pageSize: 100 });

export const getPetShopDocumentTypes = () =>
  getItemList("/petshop/auth/application-document/types");

export const saveApplicationDocument = (payload) =>
  addItem("/petshop/auth/application-document/save", { payLoad: payload });

export const getApplicationDocuments = (applicationId) =>
  getItemList(
  `/petshop/auth/application-document/draft/${applicationId}`
);

export const updateApplicationDocument = (payload) =>
  editSingleItem("/petshop/auth/application-document/save", {
    payLoad: payload,
  });

export const saveApplicationDeclaration = (payload) =>
  addItem("/petshop/auth/master/application-declaration/save", {
    payLoad: payload,
  });

export const getApplicationDeclaration = (applicationId) =>
  getItemList(
    `/petshop/auth/master/application-declaration/draft/${applicationId}`
  );

export const updateApplicationDeclaration = (payload) =>
  editSingleItem("/petshop/auth/master/application-declaration/save", {
    payLoad: payload,
  });
  export const scheduleInspection = async (payload) => {
  return addItem(
    `${REGISTRATION_INSPECTION_API_URL}save`,
    {
      payLoad: payload,
    }
  );
};

export const getPetShopInspection = (applicationId) =>
  getItemList(
    `${REGISTRATION_INSPECTION_API_URL}application/${applicationId}`
  );

export const uploadInspectionReport = ({
  applicationId,
  reportFile,
  remarks,
  recommendation,
}) => {
  const formData = new FormData();

  formData.append("applicationId", applicationId);
  formData.append("reportFile", reportFile);
  formData.append("remarks", remarks);
  formData.append("recommendation", recommendation);

  return addFormDataItem(
    `${REGISTRATION_INSPECTION_API_URL}upload-report`,
    formData
  );
};

export const togglePetShopInspectionVisibility = async (applicationId, visible) => {
  const queryParam = visible !== undefined ? `?visible=${visible}` : "";
  return editSingleItem(
    `${REGISTRATION_INSPECTION_API_URL}toggle-visibility/${applicationId}${queryParam}`
  );
};

export const fetchInspectionReportBlob = async (applicationId, filePath) => {
  if (applicationId) {
    try {
      const response = await axios({
        method: "GET",
        baseURL: BASE_API_URL,
        url: `/petshop/auth/registration-inspection/view-report/${applicationId}`,
        headers: getHeader() || {},
        responseType: "blob",
      });

      const blob = response.data;
      if (blob && !blob?.type?.includes("application/json")) {
        return blob;
      }
    } catch (err) {
      console.warn("Direct inspection view-report failed, falling back to document view:", err?.message);
    }
  }

  if (filePath) {
    const fileName = filePath.includes("/")
      ? filePath.substring(filePath.lastIndexOf("/") + 1)
      : filePath;
    return fetchApplicationDocumentBlob(fileName);
  }

  throw new Error("Inspection report file not available");
};

export const downloadInspectionReport = async (
  applicationId,
  filePath,
  defaultFileName
) => {
  try {
    const blob = await fetchInspectionReportBlob(applicationId, filePath);
    const fileName =
      defaultFileName ||
      (filePath
        ? filePath.substring(filePath.lastIndexOf("/") + 1)
        : `InspectionReport-${applicationId}.pdf`);

    const href = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = href;
    link.setAttribute("download", fileName);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(href);
    return { isSuccess: true };
  } catch (error) {
    console.error("Failed to download inspection report:", error);
    return {
      isSuccess: false,
      message: error.message || "Failed to download inspection report",
    };
  }
};

export const getInspectionReportViewUrl = (applicationId, filePath) => {
  const baseUrl = (BASE_API_URL || "http://localhost:8083").replace(/\/+$/, "");
  if (applicationId) {
    return `${baseUrl}/petshop/auth/registration-inspection/view-report/${applicationId}`;
  }
  if (filePath) {
    const fileName = filePath.includes("/")
      ? filePath.substring(filePath.lastIndexOf("/") + 1)
      : filePath;
    return `${baseUrl}/petshop/auth/application-document/view/${encodeURIComponent(fileName)}`;
  }
  return "";
};


export const uploadApplicationDocument = ({
  file,
  applicationId,
  documentTypeId,
  uploadedBy,
}) => {
  const formData = new FormData();
  formData.append("file", file);
  formData.append("applicationId", applicationId);
  formData.append("documentTypeId", documentTypeId);
  formData.append("uploadedBy", uploadedBy);

  return callApi({
    method: "POST",
    baseURL: BASE_API_URL,
    url: "/petshop/auth/application-document/upload",
    data: formData,
    headers: getHeader(),
  });
};
export const uploadResubmissionDocument = ({
  file,
  applicationId,
}) => {
  const formData = new FormData();

  formData.append("file", file);
  formData.append("applicationId", applicationId);

  return callApi({
    method: "POST",
    baseURL: BASE_API_URL,
    url: "/petshop/auth/registration-application/resubmission/upload",
    data: formData,
    headers: getHeader(),
  });
};

export const resubmitApplication = (payload) =>
  callApi({
    method: "PATCH",
    baseURL: BASE_API_URL,
    url: "/petshop/auth/registration-application/resubmit",
    data: {
      payLoad: payload,
    },
    headers: getHeader(),
  });

const encodeDocumentFilePath = (filePath) =>
  filePath
    .split("/")
    .map((segment) => encodeURIComponent(segment))
    .join("/");

export const fetchApplicationDocumentBlob = async (filePath) => {
  const response = await axios({
    method: "GET",
    baseURL: BASE_API_URL,
    url: `/petshop/auth/application-document/view/${encodeDocumentFilePath(filePath)}`,
    headers: getHeader() || {},
    responseType: "blob",
  });
  

  const blob = response.data;

  if (blob?.type?.includes("application/json")) {
    const errorText = await blob.text();
    throw new Error(errorText || "Failed to load document");
  }

  return blob;
};

// ==========================================
// Admin Final Approval APIs
// ==========================================

export const approveApplication = (id) =>
  callApi({
    method: "POST",
    baseURL: BASE_API_URL,
    url: `/petshop/auth/registration-application/approve/${id}`,
    headers: getHeader(),
  });

export const rejectApplication = (id, remarks) =>
  callApi({
    method: "POST",
    baseURL: BASE_API_URL,
    url: `/petshop/auth/registration-application/reject/${id}`,
    data: { remarks },
    headers: {
      "Content-Type": "application/json",
      ...(getHeader() || {}),
    },
  });
export const downloadPetShopRegistrationApplication = async (
  applicationId
) => {
  if (!applicationId) {
    return {
      isSuccess: false,
      message: "Application ID is required",
    };
  }

  try {
    const response = await axios({
      method: "GET",
      baseURL: BASE_API_URL,
      url: `/petshop/auth/registration-application/download/${applicationId}`,
      headers: getHeader(),
      responseType: "blob",
    });

    const blob = response.data;
    const contentDisposition =
      response.headers["content-disposition"];
    let fileName = `PetShopApplication-${applicationId}.zip`;

    if (contentDisposition) {
      const match = contentDisposition.match(
        /filename="?([^"]+)"?/i
      );
      if (match?.[1]) {
        fileName = match[1];
      }
    }

    const href = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = href;
    link.setAttribute("download", fileName);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(href);

    return { isSuccess: true };
  } catch (error) {
    return {
      isSuccess: false,
      status: error.response?.status,
      message:
        error.response?.status === 404
          ? "Application not found"
          : "Failed to download application package",
    };
  }
};

export const downloadPetShopInspectionReportFormat = async () => {
  try {
    const response = await axios({
      method: "GET",
      baseURL: BASE_API_URL,
      url: PET_SHOP_INSPECTION_REPORT_FORMAT_DOWNLOAD_URL,
      headers: getHeader() || {},
      responseType: "blob",
    });

    const blob = response.data;
    const contentDisposition = response.headers?.["content-disposition"];
    let fileName = "Pet_Shop_Inspection_Report_Format.pdf";

    if (contentDisposition) {
      const match = contentDisposition.match(/filename="?([^"]+)"?/i);
      if (match?.[1]) {
        fileName = match[1];
      }
    }

    const href = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = href;
    link.setAttribute("download", fileName);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(href);

    return { isSuccess: true };
  } catch (error) {
    console.error("Failed to download inspection report format:", error);
    return {
      isSuccess: false,
      status: error.response?.status,
      message:
        error.response?.data?.message ||
        error.message ||
        "Failed to download inspection report format",
    };
  }
};

export const generatePetShopCertificate = async (applicationId) => {
  try {
    const response = await axios({
      method: "POST",
      baseURL: BASE_API_URL,
      url: `${PET_SHOP_CERTIFICATE_GENERATE_URL}${applicationId}`,
      headers: getHeader() || {},
    });
    return {
      isSuccess: true,
      data:
        response.data?.payLoad ||
        response.data?.payload ||
        response.data?.data ||
        response.data,
    };
  } catch (error) {
    console.error("Failed to generate certificate:", error);
    return {
      isSuccess: false,
      status: error.response?.status,
      message:
        error.response?.data?.message ||
        error.message ||
        "Failed to generate certificate",
    };
  }
};

export const getPetShopCertificateDetails = async (applicationId) => {
  try {
    const response = await axios({
      method: "GET",
      baseURL: BASE_API_URL,
      url: `${PET_SHOP_CERTIFICATE_DETAILS_URL}${applicationId}`,
      headers: getHeader() || {},
    });
    return {
      isSuccess: true,
      data:
        response.data?.payLoad ||
        response.data?.payload ||
        response.data?.data ||
        response.data,
    };
  } catch (error) {
    return {
      isSuccess: false,
      status: error.response?.status,
      message:
        error.response?.data?.message ||
        error.message ||
        "Failed to load certificate details",
    };
  }
};

export const getMyPetShopCertificate = async (applicationId) => {
  try {
    const response = await axios({
      method: "GET",
      baseURL: BASE_API_URL,
      url: `${PET_SHOP_MY_CERTIFICATE_URL}${applicationId}`,
      headers: getHeader() || {},
    });
    return {
      isSuccess: true,
      data:
        response.data?.payLoad ||
        response.data?.payload ||
        response.data?.data ||
        response.data,
    };
  } catch (error) {
    return {
      isSuccess: false,
      status: error.response?.status,
      message:
        error.response?.data?.message ||
        error.message ||
        "Failed to load my certificate",
    };
  }
};

export const fetchPetShopCertificateBlob = async (applicationId) => {
  try {
    const response = await axios({
      method: "GET",
      baseURL: BASE_API_URL,
      url: `${PET_SHOP_CERTIFICATE_PREVIEW_URL}${applicationId}`,
      headers: getHeader() || {},
      responseType: "blob",
    });
    return response.data;
  } catch (error) {
    if (error.response?.data instanceof Blob) {
      try {
        const text = await error.response.data.text();
        const json = JSON.parse(text);
        const errorMsg = json.detail || json.message || "Unable to preview certificate";
        const customError = new Error(errorMsg);
        customError.response = error.response;
        customError.status = error.response.status;
        throw customError;
      } catch (err) {
        if (err.response) throw err;
      }
    }
    throw error;
  }
};

export const downloadPetShopCertificate = async (applicationId, defaultFileName) => {
  try {
    const response = await axios({
      method: "GET",
      baseURL: BASE_API_URL,
      url: `${PET_SHOP_CERTIFICATE_DOWNLOAD_URL}${applicationId}`,
      headers: getHeader() || {},
      responseType: "blob",
    });

    const blob = response.data;
    const contentDisposition = response.headers?.["content-disposition"];
    let fileName = defaultFileName || `PetShop_Certificate_${applicationId}.pdf`;

    if (contentDisposition) {
      const match = contentDisposition.match(/filename="?([^"]+)"?/i);
      if (match?.[1]) {
        fileName = match[1];
      }
    }

    const href = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = href;
    link.setAttribute("download", fileName);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(href);

    return { isSuccess: true, fileName };
  } catch (error) {
    console.error("Failed to download certificate:", error);
    let errorMessage = "Failed to download certificate";
    if (error.response?.data instanceof Blob) {
      try {
        const text = await error.response.data.text();
        const json = JSON.parse(text);
        errorMessage = json.detail || json.message || errorMessage;
      } catch {
        // Keep fallback message if blob cannot be decoded as json
      }
    } else if (error.response?.data?.message) {
      errorMessage = error.response.data.message;
    } else if (error.message) {
      errorMessage = error.message;
    }

    return {
      isSuccess: false,
      status: error.response?.status,
      message: errorMessage,
    };
  }
};

export const getPetShopCertificatePreviewUrl = (applicationId) => {
  const baseUrl = (BASE_API_URL || "http://localhost:8083").replace(/\/+$/, "");
  return `${baseUrl}${PET_SHOP_CERTIFICATE_PREVIEW_URL}${applicationId}`;
};
export const getPetShopCertificateDraftDetails = async (applicationId) => {
  try {
    const response = await axios({
      method: "GET",
      baseURL: BASE_API_URL,
      url: `${PET_SHOP_CERTIFICATE_DRAFT_DETAILS_URL}${applicationId}`,
      headers: getHeader() || {},
    });
    return {
      isSuccess: true,
      data:
        response.data?.payLoad ||
        response.data?.payload ||
        response.data?.data ||
        response.data,
    };
  } catch (error) {
    let errorMessage = "Failed to load draft certificate details";
    if (error.response?.data?.message) {
      errorMessage = error.response.data.message;
    } else if (error.message) {
      errorMessage = error.message;
    }
    return {
      isSuccess: false,
      status: error.response?.status,
      message: errorMessage,
    };
  }
};

export const fetchPetShopCertificateDraftBlob = async (applicationId) => {
  try {
    const response = await axios({
      method: "GET",
      baseURL: BASE_API_URL,
      url: `${PET_SHOP_CERTIFICATE_DRAFT_PREVIEW_URL}${applicationId}`,
      headers: getHeader() || {},
      responseType: "blob",
    });
    return response.data;
  } catch (error) {
    if (error.response?.data instanceof Blob) {
      try {
        const text = await error.response.data.text();
        const json = JSON.parse(text);
        const errorMsg = json.detail || json.message || "Unable to preview draft certificate";
        const customError = new Error(errorMsg);
        customError.response = error.response;
        customError.status = error.response.status;
        throw customError;
      } catch (err) {
        if (err.response) throw err;
      }
    }
    throw error;
  }
};
