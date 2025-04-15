import LoadingSpinner from "@/components/LoadingSpinner";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
} from "@/components/ui/select";
import { updateAlarmState } from "@/services/api/updateAlarmState";
import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "@/hooks/use-toast";
import { toastDurationConstant } from "@/utils/toastConstant";

const handleStatusChange = (newValue: string) => {
  let array: string[] = [];
  if (
    newValue === "Awaiting Action (Soak Period)" ||
    newValue === "Awaiting Action"
  ) {
    array = ["Reviewed (No Action Required)", "Under Review"];
  }
  if (newValue === "Reviewed (No Action Required)") {
    array = ["Awaiting Action", "Under Review"];
  }
  if (newValue === "Under Review") {
    array = ["Awaiting Action", "Reviewed (No Action Required)"];
  }
  if (newValue === "Reviewed (Ticket Raised)") {
    array = [""];
  }
  return array;
};

export default function AlarmStatus({
  apiValue,
  eventData,
}: {
  apiValue: string;
  eventData: {
    update_timestamp: string;
    alarmId: string;
    userId: string;
    correlatedTicketId: string;
  };
}) {
  const [newAlarmState, setNewAlarmState] = useState(apiValue);
  const [enabledInputs, setEnabledInputs] = useState<string[]>(
    handleStatusChange(apiValue)
  );
  const [loading, setLoading] = useState(false);
  const queryClient = useQueryClient();

  const handleChange = async (newValue: string) => {
    setLoading(true);
    const payload = {
      event_type: "ALARM_STATE_CHANGE",
      event_data: { ...eventData, newAlarmState: newValue },
    };

    const response = await updateAlarmState(payload);
    if (response.statusCode === 200) {
      queryClient.invalidateQueries({
        queryKey: ["networkAlarms", "bannerData"],
      });
      setNewAlarmState(newValue);
      setEnabledInputs(handleStatusChange(newValue));
    } else if (response.statusCode === 400) {
      toast({
        title: "Error",
        description: `${response.message}. Please refresh your browser page.`,
        duration: toastDurationConstant,
      });
    } else {
      toast({
        title: "Error",
        description: `Error updating alarm state.`,
        duration: toastDurationConstant,
      });
    }
    setLoading(false);
  };

  const isEnabled = (val: string) => {
    if (enabledInputs.includes(val)) {
      return false;
    } else return true;
  };

  return (
    <>
      <LoadingSpinner isLoading={loading} />
      <Select onValueChange={(newVal) => handleChange(newVal)}>
        <SelectTrigger className="border-0 shadow-none focus:ring-0 [&>svg]:ml-2 p-0">
          {newAlarmState}
        </SelectTrigger>
        <SelectContent className="">
          <SelectItem
            disabled={isEnabled("Awaiting Action (Soak Period)")}
            className="border-0 shadow-none focus:ring-0 [&>svg]:ml-2"
            value="Awaiting Action (Soak Period)"
          >
            Awaiting Action (Soak Period)
          </SelectItem>
          <SelectItem
            disabled={isEnabled("Awaiting Action")}
            className="border-0 shadow-none focus:ring-0 [&>svg]:ml-2"
            value="Awaiting Action"
          >
            Awaiting Action
          </SelectItem>
          <SelectItem
            disabled={isEnabled("Reviewed (No Action Required)")}
            className="border-0 shadow-none focus:ring-0 [&>svg]:ml-2"
            value="Reviewed (No Action Required)"
          >
            Reviewed (No Action Required)
          </SelectItem>
          <SelectItem
            disabled={isEnabled("Under Review")}
            className="border-0 shadow-none focus:ring-0 [&>svg]:ml-2"
            value="Under Review"
          >
            Under Review
          </SelectItem>
          <SelectItem
            disabled={isEnabled("Reviewed (Ticket Raised)")}
            className="border-0 shadow-none focus:ring-0 [&>svg]:ml-2"
            value="Reviewed (Ticket Raised)"
          >
            Reviewed (Ticket Raised)
          </SelectItem>
        </SelectContent>
      </Select>
    </>
  );
}
