import { Firestore } from "@google-cloud/firestore";
import { NextResponse } from "next/server";

// Firestore collection and document references
const COLLECTION_NAME = process.env.FIRESTORE_COLLECTION_NAME as string;
const DOCUMENT_ID = process.env.FIRESTORE_DOCUMENT_ID as string;
const PROJECT_ID = process.env.PROJECT_ID;
const DATABASE_ID = process.env.FIRESTORE_DATABASE_ID;

// Initialize Firestore
const firestore = new Firestore({
  projectId: PROJECT_ID,
  databaseId: DATABASE_ID,
});

export async function POST(request: Request) {
  // Ensure the request method is POST
  if (request.method === "POST") {
    try {
      // Parse incoming request body as JSON
      const data = await request.json();

      // Check if the required fields are provided
      if (!data || !data.settings) {
        return NextResponse.json({
          status: 400,
          error: "Invalid request body, settings are required.",
        });
      }

      // Reference to the Firestore document
      const docRef = firestore.collection(COLLECTION_NAME).doc(DOCUMENT_ID);
      await docRef.update({
        alarm_soak_period: data.settings.alarm_soak_period,
        alarm_cool_off_period: data.settings.alarm_cool_off_period,
      });

      // Respond with success
      return NextResponse.json({
        status: 200,
        message: "Settings updated successfully",
      });
    } catch (error) {
      console.error("Error updating documents:", error);
      // Return 500 if there's a server-side error
      return NextResponse.json({
        status: 500,
        error: "Failed to update settings from Firestore",
      });
    }
  }

  // If the method is not POST, respond with 405 Method Not Allowed
  return NextResponse.json({
    status: 405,
    error: "Method Not Allowed",
  });
}
