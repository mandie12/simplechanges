import { GetDetailsResponse } from "@/utils/types";
import GaugeSpeedChart from "@/components/Charts/GaugeSpeedChart";
import { NoDataCard } from "@/components/ErrorHandling";

export const InternetPerformance = ({
  details,
}: {
  details?: GetDetailsResponse | null;
}) => {
  if (details && details?.data) {
    return (
      <div className="flex flex-row mx-4 gap-2">
        <div className="my-3 pb-4 grow">
          <div className="border border-border rounded-lg  ">
            <div className="flex flex-row py-3 px-1 justify-between mb-[-30px]">
              <div className="grow w-[140px] flex flex-col h-[180px] text-foreground">
                <p className="text-xs font-semibold px-1">Avg. DL Speed</p>
                <div className="">
                  {details &&
                  details.data.details &&
                  details.data.details.traffic_stats.avg_dl_speed === -1 ? ( //-1 means data came back valid but no value
                    <NoDataCard message="No data found." />
                  ) : (
                    <GaugeSpeedChart
                      percentage={
                        details && details.data.details
                          ? details.data.details.traffic_stats.avg_dl_speed
                          : 0
                      }
                    />
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="my-3 grow">
          <div className="border border-border rounded-lg  ">
            <div className="flex flex-row  py-3 px-1 justify-between mb-[-30px]">
              <div className="grow w-[140px] flex flex-col h-[180px] text-foreground">
                <p className="text-xs font-semibold px-1">Avg. UL Speed</p>
                {details &&
                details.data.details &&
                details.data.details.traffic_stats.avg_ul_speed === -1 ? ( //-1 means data came back valid but no value
                  <NoDataCard message="No data found." />
                ) : (
                  <GaugeSpeedChart
                    percentage={
                      details && details.data.details
                        ? details.data.details.traffic_stats.avg_ul_speed
                        : 0
                    }
                  />
                )}
              </div>
            </div>
          </div>
        </div>
        <div className="my-3 grow">
          <div className="border border-border rounded-lg ">
            <div className="flex flex-row  py-3 px-1 justify-between mb-[-30px]">
              <div className="grow w-[140px] flex flex-col h-[180px] text-foreground">
                <p className="text-xs font-semibold px-1">Packet Loss</p>
                {details &&
                details.data.details &&
                details.data.details.traffic_stats.udp_pkt_loss === -1 ? ( //-1 means data came back valid but no value
                  <NoDataCard message="No data found." />
                ) : (
                  <GaugeSpeedChart
                    percentage={
                      details && details.data.details
                        ? details.data.details.traffic_stats.udp_pkt_loss
                        : 0
                    }
                  />
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }
};
