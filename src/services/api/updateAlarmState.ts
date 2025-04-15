import { PutResponseType } from "@/utils/types";
import { axiosPut } from "../api";

type UpdateAlarmStateType = {
  event_type: string;
  event_data: {
    update_timestamp: string;
    alarmId: string;
    newAlarmState: string;
    userId: string;
    correlatedTicketId: string;
  };
};

export const updateAlarmState = async (
  payload: UpdateAlarmStateType
): Promise<PutResponseType> => {
  const endpoint = `coss/eventmanager/v1/xgs-pon/AlarmUpdate`;

  const response = await axiosPut<PutResponseType, UpdateAlarmStateType>(
    endpoint,
    payload
  ).catch((error) => error);

  return {
    ...(response.status !== 200 && response?.response?.data),
    statusCode: response.status,
  };
};
