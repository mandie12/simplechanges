"use client";
import { WebhookOff, Layers, Webhook } from "lucide-react";

interface BaseErrorProps {
  message?: string;
}

interface RetryableErrorProps extends BaseErrorProps {
  onRetry: () => void;
}

export const NoDataCardError: React.FC<BaseErrorProps> = ({
  message = "No data found.",
}) => {
  return (
    <div className="flex flex-col items-center p-6 bg-white rounded-lg shadow-sm">
      <div className="mb-4">
        <Layers className="w-8 h-8" />
      </div>
      <div className="text-center">
        <p className="font-medium mb-2">Something went wrong!</p>
        <p className="bg-background text-sm">{message}</p>
      </div>
    </div>
  );
};

export const NoDataCard: React.FC<BaseErrorProps> = ({
  message = "No data found.",
}) => {
  return (
    <div className="flex flex-col items-center p-6 bg-white rounded-lg shadow-sm">
      <div className="mb-4">
        <Layers className="w-8 h-8" />
      </div>
      <div className="text-center">
        <p className="bg-background text-sm">{message}</p>
      </div>
    </div>
  );
};

export const RetryableCardError: React.FC<RetryableErrorProps> = ({
  message = "Failed to load API call.",
  onRetry,
}) => {
  return (
    <div className="flex flex-col items-center p-6 bg-white rounded-lg shadow-sm">
      <div className="mb-4">
        <WebhookOff className="w-8 h-8" />
      </div>
      <div className="text-center">
        <p className="font-medium mb-2">Something went wrong!</p>
        <p className="bg-background text-sm">
          {message}{" "}
          {onRetry && (
            <span
              onClick={onRetry}
              className="mt-4 inline-block bg-background hover:text-gray-800 cursor-pointer transition-colors"
            >
              Retry
            </span>
          )}
        </p>
      </div>
    </div>
  );
};

export const RetryableNodeError = ({ data }: { data: RetryableErrorProps }) => {
  return (
    <div className="flex items-center">
      <div className="custom-node border w-[280px] h-[100px] rounded border-sidebar-border bg-white">
        <div className="custom-node-header flex w-full items-start justify-between p-2">
          <div className="flex flex-col items-center w-full">
            <div className="mb-2">
              <WebhookOff className="w-6 h-6 bg-background" />
            </div>
            <p className="text-card-foreground text-s font-semibold">
              Something went wrong!
            </p>
            <p className="text-muted-foreground text-xs">
              {data.message ?? "Failed to load API call."}{" "}
              {data.onRetry && (
                <span
                  onClick={data.onRetry}
                  className="bg-background hover:text-gray-800 cursor-pointer transition-colors"
                >
                  Retry
                </span>
              )}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export const NoDataNodeError = ({ }: { data: RetryableErrorProps }) => {
  return (
    <div className="flex items-center">
      <div className="custom-node border w-[280px] rounded border-sidebar-border bg-white">
        <div className="custom-node-header flex w-full items-start justify-between p-2">
          <div className="flex flex-col items-center w-full">
            <div className="mb-2">
              <Layers className="w-6 h-6 bg-background" />
            </div>
            <p className="text-muted-foreground text-xs">No data found</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export const BannerError: React.FC<RetryableErrorProps> = ({
  message = "Failed to load API call.",
  onRetry,
}) => {
  return (
    <div className="flex items-center gap-3 px-4 py-3 bg-primary text-white rounded-lg">
      <div className="flex-shrink-0">
        <Webhook className="w-5 h-5" />
      </div>
      <p className="flex-grow text-sm">
        Something went wrong! {message}
        {onRetry && (
          <span
            onClick={onRetry}
            className="ml-1 hover:text-purple-200 cursor-pointer transition-colors"
          >
            Retry
          </span>
        )}
      </p>
    </div>
  );
};
