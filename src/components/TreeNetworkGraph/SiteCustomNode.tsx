import Badge from "../Badge";
import BellBadge from "../AlarmBadge";

type SiteData = {
  numberOfNodes?: number;
  siteName?: string;
  siteStatus: string;
  siteAlarms?: number;
};

const SiteCustomNode = ({ data }: { data: SiteData }) => {
  //decides height on number of nodes
  //TODO determine exact heigh of common nodes
  const nodeHeight = data.numberOfNodes ? `${data.numberOfNodes * 150}` : "300";

  return (
    <div className="custom-node border border-slate-400 w-[450px] rounded-lg">
      <div className="custom-node-header border-b border-slate-400 bg-white rounded-tl-lg rounded-tr-lg p-4 flex justify-between w-full items-start">
        <div>
          <h3 className="font-semibold text-card-foreground">
            {decodeURI(data?.siteName || "Site Name")}
          </h3>
          <div className="flex flex-row font-xs items-center">
            <p className="text-muted-foreground text-xs pr-1 mr-2">Site</p>
            {data.siteStatus === "Online" || data.siteStatus === "Active" ? (
              <Badge label={data.siteStatus} color="green" />
            ) : (
              <Badge label={data.siteStatus} color="red" />
            )}
          </div>
        </div>
        <div className="flex">
          {data?.siteAlarms ? (
            <BellBadge color="red" dataTestId="common-node-bell-red" />
          ) : null}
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
