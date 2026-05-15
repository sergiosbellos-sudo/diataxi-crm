import { Dropbox } from "dropbox";

const dbx = new Dropbox({ accessToken: process.env.DROPBOX_ACCESS_TOKEN });

/**
 * Creates the standard folder structure for a new client.
 */
export async function createClientFolderStructure(clientName: string, clientId: string) {
  const folderName = `${clientName.replace(/[^\w\s\u0370-\u03ff]/gi, '')} (${clientId})`;
  const basePath = `/ΔΙΑΤΑΞΗ/CRM-DIATAXI/Πελάτες/${folderName}`;

  const folders = [
    `${basePath}/01_Σχέδια`,
    `${basePath}/02_Έγγραφα`,
    `${basePath}/03_Προσφορές`,
    `${basePath}/04_Τιμολόγια_Αποδείξεις`,
  ];

  const results = [];
  for (const path of folders) {
    try {
      const response = await dbx.filesCreateFolderV2({ path });
      results.push(response.result);
    } catch (error) {
      console.error(`Error creating folder ${path}:`, error);
      // If folder already exists, we might get an error, which is fine for now
    }
  }

  // Get the shareable link for the base folder
  try {
    const linkResponse = await dbx.sharingCreateSharedLinkWithSettings({ path: basePath });
    return {
      folderPath: basePath,
      folderUrl: linkResponse.result.url,
    };
  } catch (error) {
    console.error("Error creating shared link:", error);
    // If link already exists, try to get existing links
    try {
      const existingLinks = await dbx.sharingListSharedLinks({ path: basePath });
      if (existingLinks.result.links.length > 0) {
        return {
          folderPath: basePath,
          folderUrl: existingLinks.result.links[0].url,
        };
      }
    } catch (innerError) {
      console.error("Error listing shared links:", innerError);
    }
  }

  return { folderPath: basePath, folderUrl: null };
}

/**
 * Uploads a file to a specific client subfolder.
 */
export async function uploadClientFile(
  clientPath: string,
  subfolder: '01_Σχέδια' | '02_Έγγραφα' | '03_Προσφορές' | '04_Τιμολόγια_Αποδείξεις',
  fileName: string,
  fileContent: Buffer
) {
  const path = `${clientPath}/${subfolder}/${fileName}`;
  try {
    const response = await dbx.filesUpload({
      path,
      contents: fileContent,
      mode: { '.tag': 'overwrite' },
    });
    return response.result;
  } catch (error) {
    console.error("Error uploading file:", error);
    throw error;
  }
}
