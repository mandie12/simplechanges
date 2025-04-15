import AlertBadge from "@/components/AlertBadge";
import Badge from "@/components/Badge";

type SiteData = {
  numberOfNodes?: number;
  siteName?: string;
  siteStatus: string;
  countRedIssues: number;
  countAmberIssues: number;
};

const SiteCustomNode = ({ data }: { data: SiteData }) => {
  const nodeHeight = data.numberOfNodes ? `${data.numberOfNodes * 200}` : "250";

  return (
    <div className="custom-node border border-slate-400 w-[400px] rounded-lg cursor-default">
      <div className="custom-node-header border-b border-slate-400 bg-white rounded-tl-lg rounded-tr-lg p-4 flex justify-between w-full items-start">
        <div>
          <h3 className="font-semibold text-card-foreground">
            {decodeURI(data?.siteName || "Site Name")}
          </h3>
          <div className="flex flex-row font-xs items-center">
            <p className="text-muted-foreground text-xs pr-1 mr-2">Site</p>
            {data.siteStatus && (
              <Badge
                label={data.siteStatus}
                color={
                  data.siteStatus === "Online" || data.siteStatus === "Active"
                    ? "green"
                    : "red"
                }
              />
            )}
          </div>
        </div>
        <div className="flex">
          {(data.countRedIssues > 0 || data.countAmberIssues > 0) && (
            <AlertBadge color="cyan" />
          )}
        </div>
      </div>
      <div
        className="custom-node-content"
        style={{ height: `${nodeHeight}px` }}
      ></div>
    </div>
  );
};

export default SiteCustomNode;
