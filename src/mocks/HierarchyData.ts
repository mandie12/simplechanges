export const HierarchyData = {
  status: "SUCCESS",
  data: [
    {
      site_name: null,
      name: "BARN-A-AA",
      lite_lt_cards: [
        {
          parent_name: "string",
          name: "BARN-A-AA.LT4",
          lite_lt_pon_ports: [
            {
              parent_name: "string",
              name: "BARN-A-AA.LT4.PON3",
              lite_l3_cabinet: {
                parent_name: "string",
                name: "BARN-A-AA05",
                lite_l3_splitter_1: {
                  parent_name: "string",
                  cabinet_name: "string",
                  name: "BARN-A-AA05-S0203",
                  lite_l3_splitter_2s: [
                    {
                      parent_name: "string",
                      cabinet_name: "string",
                      name: "BARN-A-AA05-S0805",
                      lite_l4_cabinets: [
                        {
                          parent_name: "string",
                          name: "BARN-A-AA05AS",
                          lite_l4_splitter_1s: [
                            {
                              parent_name: "string",
                              cabinet_name: "string",
                              name: "BARN-A-AA05-S0401",
                              lite_onus: null
                            }
                          ]
                        }
                      ]
                    }
                  ]
                }
              }
            }
          ]
        }
      ],
      lite_child_hierarchy: [
        {
          element_name: "IRVI-X-BA.LT1.PON1",
          element_type: "OLT Cabinet"
        }
      ]
    }
  ]
}
