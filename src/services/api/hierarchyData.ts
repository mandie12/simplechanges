import { axiosGet } from "../api";

export type HierarchyDataResponse = {
  data: Array<{
    site_name: string | null;
    name: string;
    lite_lt_cards: Array<{
      parent_name: string;
      name: string;
      lite_lt_pon_ports: Array<{
        parent_name: string;
        name: string;
        lite_l3_cabinet: {
          parent_name: string;
          name: string;
          lite_l3_splitter_1: {
            parent_name: string;
            cabinet_name: string;
            name: string;
            lite_l3_splitter_2s: Array<{
              parent_name: string;
              cabinet_name: string;
              name: string;
              lite_l4_cabinets: Array<{
                parent_name: string;
                name: string;
                lite_l4_splitter_1s: Array<{
                  parent_name: string;
                  cabinet_name: string;
                  name: string;
                  lite_onus: null;
                }>;
              }>;
            }>;
          };
        };
      }>;
    }>;
    lite_child_hierarchy: Array<{
      element_name: string;
      element_type: string;
    }>;
  }>;
  status: string;
  statusCode: number;
};

export type HierarchyDataWithoutOltResponse = {
  data: {
    site_name: string;
    bng_name: string;
    olt_name: string;
    olt_lt_card_name: string;
    olt_pon_port_name: string;
    l3_cabinet_name: string;
    l3_splitter_1_name: string;
    l3_splitter_2_name: string;
    l4_cabinet_name: string;
    l4_splitter_name: string;
    element_name: string;
    element_type: string;
  };
  status: string;
  statusCode: number;
};

export const fetchHierarchyData = async (
  siteName: string | null
): Promise<HierarchyDataResponse> => {
  const response = await axiosGet<HierarchyDataResponse>(
    `xgs-pon/lite/sites/${siteName}/olts`
  ).catch((error) => error);
  return {
    ...(response.hasOwnProperty("data") && response.data),
    ...(response.status !== 200 && response?.response?.data),
    statusCode: response.status,
  };
};

export const fetchHierarchyDataWithoutOlt = async (
  elementName: string | null,
  elementType: string | null
): Promise<HierarchyDataWithoutOltResponse> => {
  const response = await axiosGet<HierarchyDataWithoutOltResponse>(
    `xgs-pon/lite?element_type=${elementType}&element_name=${elementName}`
  ).catch((error) => error);
  return {
    ...(response.hasOwnProperty("data") && response.data),
    ...(response.status !== 200 && response?.response?.data),
    statusCode: response.status,
  };
};
