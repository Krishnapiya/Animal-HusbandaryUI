import { EncryptStorage } from "encrypt-storage";

export const removeDuplicateKeyValuePairs = (array) => {
  const uniqueArray = [];
  const seenIds = new Set();

  array.forEach((item) => {
    if (!seenIds.has(item.id)) {
      seenIds.add(item.id);
      uniqueArray.push(item);
    }
  });

  return uniqueArray;
};

export const parseURLParams = (search) => {
  const params = new URLSearchParams(search);
  const paramsObj = {};
  for (const [key, value] of params.entries()) {
    paramsObj[key] = key.includes("__") ? [value] : value;
  }
  return paramsObj;
};
import { toast } from "material-react-toastify";

export const downloadFile = (url) => {
  const fileNameWithExtension = url.substring(url.lastIndexOf("/") + 1);
  fetch(url)
    .then((response) => response.blob())
    .then((blob) => {
      const href = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = href;
      link.setAttribute("download", fileNameWithExtension); //or any other extension
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(href);
    })
    .catch((error) => {
      toast.error("Error downloading the file:", error);
    });
};

export const yymmdd_to_ddmmyy = (data) => {
  return data;
};

export const filterArrayOfObjectsByValue = (array, string) => {
  return array.filter((o) =>
    Object.keys(o).some((k) =>
      String(o[k]).toLowerCase().includes(string.toLowerCase()),
    ),
  );
};

export const formatBytes = (bytes) => {
  if (bytes < 0) return "Invalid value";
  if (bytes === 0) return "0 Bytes";

  const units = ["Bytes", "KB", "MB", "GB"];
  let index = 0;

  // Use a loop to determine the appropriate unit
  while (bytes >= 1024 && index < units.length - 1) {
    bytes /= 1024;
    index++;
  }

  // Return the value with appropriate unit
  return `${bytes.toFixed(2)} ${units[index]}`;
};

export const isValidURL = (urlString) => {
  try {
    new URL(urlString);
    return true; // Valid URL
  } catch (e) {
    console.log(e);
    return false; // Invalid URL
  }
};

const secret_key =
  import.meta.env.VITE_LOCAL_STORAGE_ENCRYPT_KEY || "secret-key-123";

export const encryptStorage = new EncryptStorage(secret_key, {
  doNotParseValues: true,
});

export const getCurrentOffice = () => {
  return encryptStorage.getItem("officeId");
};

export const getHeader = () => {
  try {
    const userDataStr = encryptStorage.getItem("userAuthDetails");
    if (!userDataStr) return null;

    const data =
      typeof userDataStr === "object" ? userDataStr : JSON.parse(userDataStr);
    const token = data?.token;

    if (token) {
      return { Authorization: "Bearer " + token };
    }
  } catch (err) {
    console.error("Failed to get authorization header:", err);
  }

  return null;
};

export const getUserAttributes = () => {
  const userStr = encryptStorage.getItem("userAuthDetails");
  if (!userStr) return null;

  try {
    const userDetails = JSON.parse(userStr)?.user;
    return userDetails;
  } catch (err) {
    console.error("Failed to parse userAuthDetails:", err);
    return null;
  }
};

export const getTodayLocalDate = () => {
  try {
    return new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Kolkata",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(new Date());
  } catch {
    const d = new Date();
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  }
};

export const normalizeDateToYYYYMMDD = (val) => {
  if (!val) return "";
  if (typeof val !== "string") {
    if (val instanceof Date) {
      try {
        return new Intl.DateTimeFormat("en-CA", {
          timeZone: "Asia/Kolkata",
          year: "numeric",
          month: "2-digit",
          day: "2-digit",
        }).format(val);
      } catch {
        const y = val.getFullYear();
        const m = String(val.getMonth() + 1).padStart(2, "0");
        const d = String(val.getDate()).padStart(2, "0");
        return `${y}-${m}-${d}`;
      }
    }
    return String(val);
  }
  const trimmed = val.trim();
  if (/^\d{2}[/-]\d{2}[/-]\d{4}$/.test(trimmed)) {
    const separator = trimmed.includes("/") ? "/" : "-";
    const [dd, mm, yyyy] = trimmed.split(separator);
    return `${yyyy}-${mm.padStart(2, "0")}-${dd.padStart(2, "0")}`;
  }
  if (trimmed.includes("T")) {
    return trimmed.split("T")[0];
  }
  return trimmed;
};

