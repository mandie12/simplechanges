import { ELEMENT_TYPES } from "@/utils/constants";

// [SEARCH FEATURE] node path filtering
export const findNodePath = (
  hierarchyNodeNames: string[],
  targetName: string,
  nodeTypeFromURL: string
): string[] | null => {
  if (!hierarchyNodeNames || !targetName) return null;

  // Check if the target is an ONU
  if (nodeTypeFromURL === ELEMENT_TYPES.ONU) {
    // Handle ONU path
    return hierarchyNodeNames;
  }

  // Check if the target is a regular node in the hierarchy
  if (hierarchyNodeNames.includes(targetName)) {
    return hierarchyNodeNames.slice(
      0,
      hierarchyNodeNames.indexOf(targetName) + 1
    );
  }
  // If the target node is not found in the hierarchy or as an ONU, return null
  return null;
};
