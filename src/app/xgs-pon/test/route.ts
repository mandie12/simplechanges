import { GoogleAuth } from "google-auth-library";
import { NextResponse } from "next/server";

export async function GET() {
  try {
    const auth = new GoogleAuth();
    const client = await auth.getIdTokenClient(
      "https://test-event-manager-127449819992.europe-west2.run.app"
    );

    const AUTH_TOKEN = await client.idTokenProvider.fetchIdToken(
      "https://test-event-manager-127449819992.europe-west2.run.app"
    );

    console.log("token", AUTH_TOKEN);

    const response = await fetch(
      `https://test-challenger-oss-ui.internal.zinkworks.com/xgs-pon/AlarmSummary?page_size=10&max_result=100`,
      {
        method: "GET",
        headers: {
          Authorization: `Bearer ${AUTH_TOKEN}`,
          "Content-Type": "application/json",
        },
        credentials: "include",
      }
    );

    if (!response.ok) {
      console.error(`HTTP error! status: ${response.status}`);
      return NextResponse.json({
        status: response.status,
        data: response,
      });
    }

    // const data = await response.json();
    console.log("response data", response.json());
    return NextResponse.json({
      status: 200,
      data: response,
    });
  } catch (error) {
    console.error("Error:", error);

    return NextResponse.json({
      status:
        error instanceof Error ? 500 : (error as { status: number }).status,
      data: error instanceof Error ? error.message : String(error),
    });
  }
}
