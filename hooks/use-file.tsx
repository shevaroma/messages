import { useEffect, useRef, useState } from "react";
import { addFile, removeFile } from "@/lib/files";

// Must match the limit in storage.rules.
const MAX_FILE_SIZE = 25 * 1024 * 1024;

const useFile = (chatID: string) => {
  const [file, setSelectedFile] = useState<File>();
  const [fileError, setFileError] = useState<string | null>(null);
  const [fileDownloadURL, setFileDownloadURL] = useState<string>();
  // Set when the file was sent, so its upload is kept instead of deleted.
  const sent = useRef(false);
  useEffect(() => {
    setFileDownloadURL(undefined);
    if (file === undefined) return;
    sent.current = false;
    // Ignore the result of an upload whose file was replaced or removed.
    let cancelled = false;
    let uploadedPath: string | undefined;
    addFile(file, chatID).then(
      ({ path, downloadURL }) => {
        if (cancelled) {
          void removeFile(path);
          return;
        }
        uploadedPath = path;
        setFileDownloadURL(downloadURL);
      },
      (error) => {
        if (cancelled) return;
        console.error("File upload failed", error);
        setFileError(`Couldn't upload ${file.name}.`);
        setSelectedFile(undefined);
      },
    );
    return () => {
      cancelled = true;
      // Delete uploads that were removed, replaced or abandoned before sending.
      if (uploadedPath !== undefined && !sent.current) {
        void removeFile(uploadedPath);
      }
    };
  }, [file, chatID]);
  const setFile = (file?: File) => {
    if (file !== undefined && file.size >= MAX_FILE_SIZE) {
      setFileError(`${file.name} is too large. Files must be under 25 MB.`);
      return;
    }
    setFileError(null);
    setSelectedFile(file);
  };
  const markFileSent = () => {
    if (file === undefined) return;
    sent.current = true;
    setSelectedFile(undefined);
  };
  return { file, setFile, fileDownloadURL, fileError, markFileSent };
};

export default useFile;
