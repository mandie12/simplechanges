import { Button } from "@/components/ui/button";
import { Download, ListFilter, RefreshCw } from "lucide-react";
import React, { Dispatch, SetStateAction, useState } from "react";
import { Input } from "@/components/ui/input";
import Select from "react-select";
import { format } from "date-fns";
import { CalendarIcon } from "lucide-react";
import { cn } from "@/utils/utils";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { FilterOption, SiteData } from "@/utils/types";
import { DateRange } from "react-day-picker";
import { toast } from "@/hooks/use-toast";
import moment from "moment";
import { fetchNetworkAlarmsDownloadLink } from "@/services/api/exportData";
import LoadingSpinner from "@/components/LoadingSpinner";
import { AxiosError } from "axios";
import { toastDurationConstant } from "@/utils/toastConstant";
import { elementTypeOptions } from "@/utils/constants";
import { MultiSelect } from "@/components/ui/multi-select";

const priorityOptions: FilterOption[] = [
  { value: "P1", label: "P1" },
  { value: "P2", label: "P2" },
];

const alarmStatusOptions: FilterOption[] = [
  {
    value: "Awaiting Action (Soak Period)",
    label: "Awaiting Action (Soak Period)",
  },
  { value: "Awaiting Action", label: "Awaiting Action" },
  {
    value: "Reviewed (No Action Required)",
    label: "Reviewed (No Action Required)",
  },
  { value: "Under Review", label: "Under Review" },
  { value: "Reviewed (Ticket Raised)", label: "Reviewed (Ticket Raised)" },
];

type FiltersType = {
  site:
    | { value: string | undefined; label: string | undefined }
    | null
    | undefined;
  elementType: string[] | undefined;
  elementName: string | undefined;
  alarmStatus: string | null | undefined;
  ticketNo: string | undefined;
  priority: string | null | undefined;
  date: DateRange | undefined;
};

const initialFilters: FiltersType = {
  site: null,
  elementType: [],
  elementName: "",
  alarmStatus: null,
  ticketNo: "",
  priority: null,
  date: undefined,
};

export default function AlarmsFilters({
  destination,
  sitesStatusCode,
  isSitesLoading,
  alarmsStatusCode,
  isLoading,
  sitesData,
  setFilters,
  setCurrentPage,
  setStartIndex,
  setSort,
  setPageDestination,
}: {
  destination: string | null | undefined;
  sitesData: SiteData[] | undefined;
  sitesStatusCode: number | undefined;
  alarmsStatusCode: number | undefined;
  isLoading: boolean;
  isSitesLoading: boolean;
  setFilters: Dispatch<SetStateAction<string>>;
  setCurrentPage: Dispatch<SetStateAction<number>>;
  setStartIndex: Dispatch<SetStateAction<number>>;
  setSort: React.Dispatch<React.SetStateAction<string>>;
  setPageDestination: React.Dispatch<React.SetStateAction<string | null>>;
}) {
  const [showFilters, setShowFilters] = useState(false);
  const [value, setValue] = useState(initialFilters);
  const [exportLoading, setExportLoading] = useState(false);
  const [multiSelectReset, setMultiSelectReset] = useState<string | undefined>(
    undefined
  );
  const siteOptions: FilterOption[] = [];
  if (sitesData?.length) {
    sitesData.map((site) =>
      siteOptions.push({ value: site.site_name, label: site.hubsite })
    );
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setValue({ ...value, [e.target.name]: e.target.value });
  };

  const createQuery = () => {
    let query = "";
    if (value.site?.value) {
      query += `&site_name=${value.site.value}`;
    }
    if (value.elementType?.length) {
      value.elementType.map((type) => {
        query += `&element_type=${type}`;
      });
    }
    if (value.elementName) {
      query += `&element_name=${value.elementName}`;
    }
    if (value.alarmStatus) {
      query += `&alarm_state=${value.alarmStatus}`;
    }
    if (value.ticketNo) {
      query += `&ticket=${value.ticketNo}`;
    }
    if (value.priority) {
      query += `&alarm_perceivedSeverity=${value.priority}`;
    }
    if (value?.date?.from) {
      query += `&ticket_raised_start_date=${format(value.date.from, "yyyy-MM-dd")}`;
    }
    if (value?.date?.to) {
      query += `&ticket_raised_end_date=${format(value.date.to, "yyyy-MM-dd")}`;
    }
    setFilters(query);
    setCurrentPage(1);
    setPageDestination(null);
    setStartIndex(0);
  };

  const handleReset = () => {
    setValue(initialFilters);
    setFilters("");
    setSort("");
    setPageDestination(null);
    setStartIndex(0);
    setCurrentPage(1);
    setMultiSelectReset(new Date().getTime().toString());
  };

  const handleDownload = async () => {
    setExportLoading(true);

    try {
      const res = await fetchNetworkAlarmsDownloadLink(destination);

      if (res?.data?.length) {
        // Create a hidden link and trigger the download
        const link = document.createElement("a");
        link.href = res.data[0];
        link.setAttribute(
          "download",
          `${moment().format("YYYY-MM-DD")}-network-alarms-export`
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
          Network Alarms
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
            disabled={exportLoading || alarmsStatusCode !== 200 || isLoading}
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
              <Select
                className="w-full border border-input text-sm [&>div]:border-none [&>div]:min-h-0 rounded-md"
                placeholder="Site"
                isLoading={isSitesLoading}
                isDisabled={isSitesLoading || sitesStatusCode !== 200}
                name="site"
                value={
                  value.site
                    ? { value: value.site.value, label: value.site.label }
                    : null
                }
                onChange={(selectedValue) =>
                  setValue({
                    ...value,
                    site: {
                      value: selectedValue?.value,
                      label: selectedValue?.label,
                    },
                  })
                }
                options={siteOptions}
              />
            </div>
            <div className=" w-full max-w-[25%] pr-2">
              <MultiSelect
                value={value.elementType}
                options={elementTypeOptions}
                onValueChange={(selectedValue) =>
                  setValue({ ...value, elementType: selectedValue })
                }
                placeholder="Element type"
                variant="inverted"
                animation={2}
                maxCount={1}
                className="min-h-[38px] [&_svg]:size-5"
                multiSelectReset={multiSelectReset}
              />
            </div>
            <div className=" w-full max-w-[25%] pr-2">
              <Input
                className="w-full border-input h-auto min-h-[38px] text-sm"
                type="text"
                placeholder="Element name"
                name="elementName"
                value={value.elementName}
                onChange={(e) => {
                  handleChange(e);
                }}
              />
            </div>
            <div className=" w-full max-w-[25%] pr-2">
              <Select
                className="w-full border border-input text-sm [&>div]:border-none [&>div]:min-h-0 rounded-md"
                placeholder="Status"
                name="alarmStatus"
                value={
                  value.alarmStatus
                    ? { value: value.alarmStatus, label: value.alarmStatus }
                    : null
                }
                onChange={(selectedValue) =>
                  setValue({ ...value, alarmStatus: selectedValue?.value })
                }
                options={alarmStatusOptions}
              />
            </div>
          </div>

          <div className="flex items-center">
            <div className=" w-full max-w-[25%] pr-2">
              <Input
                className="w-full border-input h-auto min-h-[38px] text-sm"
                type="text"
                placeholder="Ticket#"
                name="ticketNo"
                value={value.ticketNo}
                onChange={(e) => {
                  handleChange(e);
                }}
              />
            </div>
            <div className=" w-full max-w-[25%] pr-2">
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant={"outline"}
                    className={cn(
                      "w-full justify-start text-left font-normal border-input px-2 text-sm min-h-[38px]",
                      !value.date && "text-muted-foreground"
                    )}
                  >
                    <CalendarIcon />
                    {value.date?.from ? (
                      value.date.to ? (
                        <>
                          {format(value.date.from, "LLL dd, y")} -{" "}
                          {format(value.date.to, "LLL dd, y")}
                        </>
                      ) : (
                        format(value.date.from, "LLL dd, y")
                      )
                    ) : (
                      <span>Pick a date</span>
                    )}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="range"
                    selected={value.date}
                    onSelect={(selectedDate) =>
                      setValue({ ...value, date: selectedDate })
                    }
                    numberOfMonths={2}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
            </div>
            <div className=" w-full max-w-[25%] pr-2">
              <Select
                placeholder="Recommended priority"
                name="priority"
                className="w-full border border-input text-sm [&>div]:border-none [&>div]:min-h-0 rounded-md"
                value={
                  value?.priority
                    ? { value: value.priority, label: value.priority }
                    : null
                }
                onChange={(selectedValue) =>
                  setValue({ ...value, priority: selectedValue?.value })
                }
                options={priorityOptions}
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
