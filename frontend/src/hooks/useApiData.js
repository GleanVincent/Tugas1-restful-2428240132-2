import { useEffect, useState } from "react";
import api, { getApiError } from "../api";

const apiUrl = import.meta.env.VITE_API_URL;

export default function useApiData(path) {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(Boolean(apiUrl));
  const [refreshKey, setRefreshKey] = useState(0);
  const [error, setError] = useState(
    apiUrl ? "" : "VITE_API_URL belum diatur di file .env proyek frontend.",
  );

  useEffect(() => {
    if (!apiUrl) return undefined;

    const controller = new AbortController();
    api
      .get(path, { signal: controller.signal })
      .then(({ data: result }) => {
        const records = Array.isArray(result) ? result : result.data;
        if (!Array.isArray(records)) {
          throw new Error("Format data dari API tidak sesuai.");
        }
        setData(records);
        setError("");
      })
      .catch((err) => {
        if (!controller.signal.aborted) setError(getApiError(err));
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, [path, refreshKey]);

  function reload() {
    setLoading(true);
    setRefreshKey((current) => current + 1);
  }

  return { data, loading, error, reload };
}
