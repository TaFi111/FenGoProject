import { Directory, File, Paths } from "expo-file-system";

export async function persistPhotoLocally(tempUri, prefix = "card") {
  if (!tempUri) return tempUri;

  try {
    const photosDir = new Directory(Paths.document, "fengo_photos");
    if (!photosDir.exists) {
      photosDir.create({ intermediates: true, idempotent: true });
    }

    const cleanExt = tempUri.split(".").pop()?.split("?")[0] || "jpg";
    const ext = cleanExt.length <= 4 ? cleanExt : "jpg";
    const filename = `${prefix}_${Date.now()}_${Math.floor(Math.random() * 1000)}.${ext}`;

    const srcFile = new File(tempUri);
    const destFile = new File(photosDir, filename);
    srcFile.copy(destFile);

    return destFile.uri || tempUri;
  } catch (err) {
    console.log("persistPhotoLocally fallback:", err?.message || err);
    return tempUri;
  }
}
