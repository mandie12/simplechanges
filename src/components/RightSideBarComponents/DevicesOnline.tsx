import GaugeChart from "@/components/Charts/GaugeChart";
import StackedBarChart from "@/components/Charts/StackedBarChart";
import { fetchElementDeviceStatus } from "@/services/api/elementDeviceStatus";
import { Button } from "@/components/ui/button";
import { RefreshCcw } from "lucide-react";
import { SectionLabel } from "@/components/RightSideBarComponents/SectionLabel";
import moment from "moment";
import { Skeleton } from "@/components/ui/skeleton";
import { useRouter } from "next/navigation";
import { NoDataCard } from "@/components/ErrorHandling";
import {
  GetDetailsResponse,
  ConnectedDeviceStatus,
  Status,
} from "@/utils/types";

import { useState, useEffect } from "react";
import { RetryableCardError } from "@/components/ErrorHandling";

export default function DevicesOnline({
  details,
  elementName,
  elementType,
}: {
  details?: GetDetailsResponse | null;
  elementName: string;
  elementType: string;
}) {
  const [connectedDeviceStatus, setConnectedDeviceStatus] =
    useState<ConnectedDeviceStatus>();
  const [apiStatusCode, setApiStatusCode] = useState<number | undefined>(
    undefined
  );
  const [isLoading, setIsLoading] = useState(true);

  const router = useRouter();

  useEffect(() => {
    setIsLoading(true);
    if (details && details.data) {
      setConnectedDeviceStatus(details?.data.details?.connected_device_status);
      setIsLoading(false);
      setApiStatusCode(details?.statusCode);
    }
  }, [details]);

  const getPercentage = () => {
    let percentageDevicesOnline = 0;
    //get from latest data
    //get from last element in the list
    if (connectedDeviceStatus?.status) {
      const lastIndex = connectedDeviceStatus.status.length - 1;
      const lastStatus = connectedDeviceStatus.status[lastIndex];

      const onlineDivideByConnected =
        lastStatus.connected_devices_online /
        lastStatus.total_connected_devices;

      if (
        lastStatus.total_connected_devices === -1 &&
        onlineDivideByConnected === 0 //checks has a -1 means no data
      ) {
        percentageDevicesOnline = 0;
      } else if (
        lastStatus.total_connected_devices > 0 &&
        onlineDivideByConnected === 0 //checks has a number greater than 0
      ) {
        percentageDevicesOnline = 100;
      } else if (onlineDivideByConnected > 0) {
        percentageDevicesOnline = Math.round(onlineDivideByConnected * 100);
      } else {
        percentageDevicesOnline = 0; //if no number 0 devices
      }
    }

    return percentageDevicesOnline;
  };

  const getOnlineData = () => {
    let onlineData: number[] = [];
    //get from latest data
    //get from last element in the list
    if (connectedDeviceStatus?.status) {
      onlineData = connectedDeviceStatus.status.map(
        (s: Status) => s.connected_devices_online
      );
    }

    return onlineData;
  };

  const getOfflineData = () => {
    let offllineData: number[] = [];
    //get from latest data
    //get from last element in the list
    if (connectedDeviceStatus?.status) {
      offllineData = connectedDeviceStatus.status.map(
        (s: Status) => s.connected_devices_offline
      );
    }

    return offllineData;
  };

  const refreshCharts = async () => {
    setIsLoading(true);

    const startDateTime = moment(new Date())
      .subtract(3, "hours")
      .format("YYYY-MM-DDTHH:mm:ss[Z]");

    const endDateTime = moment(new Date()).format("YYYY-MM-DDTHH:mm:ss[Z]");
    const filters = "";
    const refreshResponse = await fetchElementDeviceStatus(
      filters,
      startDateTime,
      endDateTime,
      elementName,
      elementType
    );

    setApiStatusCode(refreshResponse?.statusCode);

    setConnectedDeviceStatus(refreshResponse?.data);

    setIsLoading(false);
  };

  const handleNavigate = () => {
    router.push(`/?elementType=${elementType}&elementName=${elementName}`);
  };

  if (isLoading) {
    return (
      <div className="mx-0">
        <hr className="border-border " />
        <div className="p-4">
          <div className="flex flex-row justify-between items-center ">
            <Skeleton className="h-64  w-full max-w-[520px]"></Skeleton>
          </div>
        </div>
      </div>
    );
  }

  if (apiStatusCode === 404 || !connectedDeviceStatus?.status?.length) {
    return (
      <>
        <SectionLabel
          label="Device Status"
          subLabel="Last 3hrs"
          linkText="Refresh"
          icon={<RefreshCcw size={12} />}
          clickFunction={refreshCharts}
        />
        <div className="mx-0 mt-4">
          <hr className="border-border " />
          <div className="my-3 mx-4">
            <NoDataCard message="No data found." />
          </div>
        </div>
      </>
    );
  }

  if (apiStatusCode !== 200) {
    return (
      <>
        <SectionLabel label="Device Status" subLabel="Last 3hrs" />
        <div className="mx-0 mt-4">
          <hr className="border-border " />
          <div className="my-3 mx-4">
            <RetryableCardError onRetry={refreshCharts} />
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <SectionLabel
        label="Device Status"
        subLabel="Last 3hrs"
        linkText="Refresh"
        icon={<RefreshCcw size={12} />}
        clickFunction={refreshCharts}
      />
      <div className="my-3 mx-4">
        <div className="border border-border rounded-lg my-2 ">
          {connectedDeviceStatus?.status[
            connectedDeviceStatus.status?.length - 1
          ].total_connected_devices === -1 ? (
            <NoDataCard message="No data found." />
          ) : (
            <div className="flex flex-row pt-3 px-2 justify-between mb-[-30px]">
              <div className="flex flex-col  text-foreground">
                <p className="text-sm font-medium ">Devices Online</p>
                <p className="font-bold text-3xl pt-2">
                  {`${
                    connectedDeviceStatus?.status[
                      connectedDeviceStatus.status?.length - 1
                    ].total_connected_devices -
                    connectedDeviceStatus?.status[
                      connectedDeviceStatus.status?.length - 1
                    ].connected_devices_offline
                  } `}
                </p>
              </div>
              <div className="mt-[-20px] h-[140px]">
                <GaugeChart percentage={getPercentage()} />
              </div>
            </div>
          )}
        </div>
      </div>

      {connectedDeviceStatus && connectedDeviceStatus.status.length > 1 ? (
        <div className="my-3 mx-4">
          <div className="border border-border rounded-lg my-2 ">
            <StackedBarChart
              onlineData={getOnlineData()}
              offlineData={getOfflineData()}
            />
          </div>
        </div>
      ) : (
        <div className="my-3 mx-4">
          <div className="border border-border rounded-lg my-2 ">
            <NoDataCard message="No data found." />
          </div>
        </div>
      )}

      <div className="flex flex-row-reverse items-center gap-2 mx-4 pb-3">
        <Button
          type="submit"
          variant="default"
          size="sm"
          className="font-normal"
          onClick={handleNavigate}
        >
          Analyse data
        </Button>
      </div>
    </>
  );
}
