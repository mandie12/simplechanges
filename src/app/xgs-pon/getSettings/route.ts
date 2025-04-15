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

export async function GET(request: Request) {
  // Ensure the request method is GET
  if (request.method === "GET") {
    try {
      // Read the Firestore document
      const docRef = firestore.collection(COLLECTION_NAME).doc(DOCUMENT_ID);
      const doc = await docRef.get();

      if (doc.exists) {
        // Success response with the document data
        return NextResponse.json({
          status: 200,
          data: doc.data(),
        });
      } else {
        console.log("No such document or collection!");
        // Return 404 with error message
        return NextResponse.json({
          status: 404,
          error: "No such document or collection",
        });
      }
    } catch (error) {
      console.error("Error retrieving documents:", error);
      // Return 500 if there's a server-side error
      return NextResponse.json({
        status: 500,
        error: "Failed to retrieve settings from Firestore",
      });
    }
  }

  // If the method is not GET, respond with 405 Method Not Allowed
  return NextResponse.json({
    status: 405,
    error: "Method Not Allowed",
  });
}
