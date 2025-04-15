import { Button } from "@/components/ui/button";
import { Download, ListFilter, RefreshCw } from "lucide-react";
import React, { Dispatch, SetStateAction, useState } from "react";
import { Input } from "@/components/ui/input";
import { toast } from "@/hooks/use-toast";
import moment from "moment";
import { fetchPhysicalCapacityDownloadLink } from "@/services/api/exportData";
import LoadingSpinner from "@/components/LoadingSpinner";
import { AxiosError } from "axios";
import { toastDurationConstant } from "@/utils/toastConstant";

type FiltersType = {
  l4Name: string | undefined;
  l4Category: string | undefined;
  l3Name: string | undefined;
  l3Category: string | undefined;
  oltCategory: string | undefined;
  overallCategory: string | undefined;
};

const initialFilters: FiltersType = {
  l4Name: "",
  l4Category: "",
  l3Name: "",
  l3Category: "",
  oltCategory: "",
  overallCategory: "",
};

export default function PhysicalCapacityFilters({
  destination,
  physicalCapacityStatusCode,
  isLoading,
  setFilters,
  setCurrentPage,
  setStartIndex,
  setSort,
  setPageDestination,
}: {
  destination: string | null | undefined;
  physicalCapacityStatusCode: number | undefined;
  isLoading: boolean;
  setFilters: Dispatch<SetStateAction<string>>;
  setCurrentPage: Dispatch<SetStateAction<number>>;
  setStartIndex: Dispatch<SetStateAction<number>>;
  setSort: React.Dispatch<React.SetStateAction<string>>;
  setPageDestination: React.Dispatch<React.SetStateAction<string | null>>;
}) {
  const [showFilters, setShowFilters] = useState(false);
  const [value, setValue] = useState(initialFilters);
  const [exportLoading, setExportLoading] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setValue({ ...value, [e.target.name]: e.target.value });
  };

  const createQuery = () => {
    let query = "";
    if (value.l4Name) {
      query += `&l4_name=${value.l4Name}`;
    }
    if (value.l4Category) {
      query += `&l4_category=${value.l4Category}`;
    }
    if (value.l3Name) {
      query += `&l3_name=${value.l3Name}`;
    }
    if (value.l3Category) {
      query += `&l3_category=${value.l3Category}`;
    }
    if (value.oltCategory) {
      query += `&olt_category=${value.oltCategory}`;
    }
    if (value.overallCategory) {
      query += `&overall_category=${value.overallCategory}`;
    }
    setFilters(query);
    setCurrentPage(1);
    setStartIndex(0);
    setPageDestination(null);
  };

  const handleReset = () => {
    setValue(initialFilters);
    setFilters("");
    setSort("");
    setStartIndex(0);
    setCurrentPage(1);
    setPageDestination(null);
  };

  const handleDownload = async () => {
    setExportLoading(true);

    try {
      const res = await fetchPhysicalCapacityDownloadLink(destination);

      if (res?.export_urls?.length) {
        // Create a hidden link and trigger the download
        const link = document.createElement("a");
        link.href = res.export_urls[0];
        link.setAttribute(
          "download",
          `${moment().format("YYYY-MM-DD")}-physical-capacity-export`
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
      setExportLoading(false);
    }
  };

  return (
    <div className="flex flex-col">
      <LoadingSpinner isLoading={exportLoading} />
      <div className="flex justify-between bg-accent p-4 border-b border-border rounded-tr-md rounded-tl-md ">
        <h2 className="text-lg font-semibold text-foreground">
          Network Capacity
        </h2>

        <div className="flex">
          <Button
            variant={"ghost"}
            className={`flex items-center justify-center mr-5 text-sm font-medium px-4 py-2 border ${showFilters ? "bg-white hover:bg-white border-input rounded-md" : "border-transparent"}`}
            onClick={() => setShowFilters(!showFilters)}
          >
            <ListFilter className="mr-2 h-4" />
            <span>{showFilters ? "Filters off" : "Filters"}</span>
          </Button>
          <Button
            onClick={handleDownload}
            disabled={
              exportLoading || physicalCapacityStatusCode !== 200 || isLoading
            }
            className="flex items-center justify-center text-white rounded-md px-4 py-2 text-sm font-medium"
          >
            <Download className="mr-2 h-4" />
            <span>Export</span>
          </Button>
        </div>
      </div>

      {showFilters && (
        <div className="flex flex-col p-4 border-b border-border">
          <div className="flex items-center mb-2">
            <div className=" w-full max-w-[25%] pr-2">
              <Input
                className="w-full border-input h-auto min-h-[38px] text-sm"
                type="text"
                placeholder="L4 Name"
                name="l4Name"
                value={value.l4Name}
                onChange={(e) => {
                  handleChange(e);
                }}
              />
            </div>
            <div className=" w-full max-w-[25%] pr-2">
              <Input
                className="w-full border-input h-auto min-h-[38px] text-sm"
                type="text"
                placeholder="L4 Category"
                name="l4Category"
                value={value.l4Category}
                onChange={(e) => {
                  handleChange(e);
                }}
              />
            </div>
            <div className=" w-full max-w-[25%] pr-2">
              <Input
                className="w-full border-input h-auto min-h-[38px] text-sm"
                type="text"
                placeholder="L3 Name"
                name="l3Name"
                value={value.l3Name}
                onChange={(e) => {
                  handleChange(e);
                }}
              />
            </div>
            <div className=" w-full max-w-[25%] pr-2">
              <Input
                className="w-full border-input h-auto min-h-[38px] text-sm"
                type="text"
                placeholder="L3 Category"
                name="l3Category"
                value={value.l3Category}
                onChange={(e) => {
                  handleChange(e);
                }}
              />
            </div>
          </div>

          <div className="flex items-center">
            <div className=" w-full max-w-[25%] pr-2">
              <Input
                className="w-full border-input h-auto min-h-[38px] text-sm"
                type="text"
                placeholder="OLT Category"
                name="oltCategory"
                value={value.oltCategory}
                onChange={(e) => {
                  handleChange(e);
                }}
              />
            </div>
            <div className=" w-full max-w-[25%] pr-2">
              <Input
                className="w-full border-input h-auto min-h-[38px] text-sm"
                type="text"
                placeholder="Overall Category"
                name="overallCategory"
                value={value.overallCategory}
                onChange={(e) => {
                  handleChange(e);
                }}
              />
            </div>

            <Button
              className="mr-2"
              variant="outline"
              size="icon"
              onClick={handleReset}
            >
              <RefreshCw />
            </Button>

            <Button className="min-w-20" onClick={createQuery}>
              Apply
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
