export function POST() {
  return Response.json({
    status: 0,
    error: "string",
    message: "Comment added successfully",
    details: "string",
  });
}

//"Comment added successfully"

// {
//   "detail": [
//       {
//           "type": "missing",
//           "loc": [
//               "body",
//               "elementName"
//           ],
//           "msg": "Field required",
//           "input": {
//               "elementType": "OLT Cabinet",
//               "userId": "string",
//               "userName": "string",
//               "comment": "string"
//           }
//       }
//   ]
// }

// {
//   "detail": [
//       {
//           "type": "enum",
//           "loc": [
//               "body",
//               "elementType"
//           ],
//           "msg": "Input should be 'OLT Cabinet', 'LT Card', 'PON Port', 'L3 Cabinet', 'L3 Splitter 1', 'L3 Splitter 2', 'L4 Cabinet', 'L4 Splitter 1' or 'ONU'",
//           "input": "",
//           "ctx": {
//               "expected": "'OLT Cabinet', 'LT Card', 'PON Port', 'L3 Cabinet', 'L3 Splitter 1', 'L3 Splitter 2', 'L4 Cabinet', 'L4 Splitter 1' or 'ONU'"
//           }
//       }
//   ]
// }
