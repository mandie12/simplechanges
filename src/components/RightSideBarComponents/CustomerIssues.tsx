import { ELEMENT_TYPES } from "@/utils/constants";
import { GetDetailsResponse } from "@/utils/types";

export const CustomerIssues = ({
  details,
  elementType,
}: {
  details?: GetDetailsResponse | null;
  elementType: string;
}) => {
  if (details && details?.data) {
    return (
      <div
        className="grow flex flex-nowrap flex-row mx-4 gap-2"
        data-testid="CustomerIssues"
      >
        {elementType === ELEMENT_TYPES.ONU ? (
          <div className="my-3 pb-4 grow basis-1">
            <div
              className={`border border-border rounded-lg  pb-4 ${
                elementType === ELEMENT_TYPES.ONU ? "min-h-[138px]" : ""
              } `}
            >
              <div className="flex flex-row  py-3 px-2 justify-between">
                <div className="flex flex-col  text-foreground">
                  <p className="text-xs font-semibold ">Tier of service</p>

                  <p
                    className="font-bold text-3xl pt-2"
                    data-testid="CustomerIssues-faults"
                  >
                    {details && details.data?.details
                      ? details.data?.details.customer_tier_of_service
                          .tier_of_service
                      : 0}
                  </p>
                </div>
              </div>
            </div>
          </div>
        ) : null}

        <div className="my-3 pb-4 grow basis-1">
          <div
            className={`border border-border rounded-lg  pb-4 ${
              elementType === ELEMENT_TYPES.ONU ? "min-h-[138px]" : ""
            } `}
          >
            <div className="flex flex-row  py-3 px-2 justify-between">
              <div className="flex flex-col  text-foreground">
                <p className="text-xs font-semibold ">Faults Raised</p>

                <p
                  className="font-bold text-3xl pt-2"
                  data-testid="CustomerIssues-faults"
                >
                  {details && details.data?.details
                    ? details.data?.details.customer_efforts.faults
                    : 0}
                </p>
              </div>
            </div>
          </div>
        </div>
        <div className="my-3 grow basis-1">
          <div
            className={`border border-border rounded-lg  pb-4 ${
              elementType === ELEMENT_TYPES.ONU ? "min-h-[138px]" : ""
            } `}
          >
            <div className="flex flex-row  py-3 px-2 justify-between">
              <div className="flex flex-col  text-foreground">
                <p className="text-xs font-semibold ">Trucks Raised</p>

                <p
                  className="font-bold text-3xl pt-2"
                  data-testid="CustomerIssues-trucks"
                >
                  {details && details.data?.details
                    ? details.data?.details.customer_efforts.trucks
                    : 0}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }
};
