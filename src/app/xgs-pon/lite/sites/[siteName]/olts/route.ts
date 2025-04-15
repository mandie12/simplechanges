export function GET() {
  return Response.json({
    status: "SUCCESS",
    data: [
      {
        site_name: "irvi",
        name: "IRVI-X-BA",
        lite_lt_cards: null,
        lite_child_hierarchy: null,
      },
    ],
  });
}
