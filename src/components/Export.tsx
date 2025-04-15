"use client";
import { useState } from "react";
import { Button } from "./ui/button";
import { Download } from "lucide-react";
import { fetchNetworkTopologyDownloadLink } from "@/services/api/exportData";
import { toast } from "@/hooks/use-toast";
import moment from "moment";
import LoadingSpinner from "./LoadingSpinner";
import { AxiosError } from "axios";
import { toastDurationConstant } from "@/utils/toastConstant";

export default function Export() {
  const [loading, setLoading] = useState(false);

  const handleDownload = async () => {
    setLoading(true);

    try {
      const res = await fetchNetworkTopologyDownloadLink();

      if (res?.data?.length) {
        // Create a hidden link and trigger the download
        const link = document.createElement("a");
        link.href = res.data[0];
        link.setAttribute(
          "download",
          `${moment().format("YYYY-MM-DD")}-topology-network-export`
        ); // Optional: Forces the browser to download
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      }
    } catch (error) {
      const err = error as AxiosError;
      // Show an error toast  if the download fails
      toast({
        title: "Error",
        description: `There was an error downloading the file. Error code ${err?.status}`,
        duration: toastDurationConstant,
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <LoadingSpinner isLoading={loading} />
      <Button
        data-testid="export-button"
        variant="ghost"
        onClick={handleDownload}
        disabled={loading}
        className="border border-input rounded-md shadow-sm p-1 min-w-9 min-h-9"
      >
        <Download />
      </Button>
    </>
  );
}
