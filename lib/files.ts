import {
  deleteObject,
  getDownloadURL,
  ref,
  uploadBytes,
} from "@firebase/storage";
import firebase from "@/lib/firebase";

const addFile = async (file: File, chatID: string) => {
  const result = await uploadBytes(
    ref(
      firebase.storage,
      `files/${chatID}/${crypto.randomUUID()}-${file.name}`,
    ),
    file,
    // Lets the security rules allow only the uploader to delete the file.
    { customMetadata: { uploader: firebase.auth.currentUser?.uid ?? "" } },
  );
  return {
    path: result.ref.fullPath,
    downloadURL: await getDownloadURL(result.ref),
  };
};

const removeFile = async (path: string) => {
  try {
    await deleteObject(ref(firebase.storage, path));
  } catch (error) {
    console.error("Failed to delete file", error);
  }
};

// Whether a URL is a download URL of a file in this project's storage bucket,
// so messages cannot link to arbitrary sites or javascript: URIs.
const isFileDownloadURL = (url: string) => {
  const bucket = firebase.storage.app.options.storageBucket;
  if (bucket === undefined) return false;
  const prefix = `https://firebasestorage.googleapis.com/v0/b/${encodeURIComponent(bucket)}/o/`;
  return url.startsWith(prefix);
};

export { addFile, removeFile, isFileDownloadURL };
