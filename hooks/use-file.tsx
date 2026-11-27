import { useEffect, useRef, useState } from "react";
import { addFile, removeFile } from "@/lib/files";

const useFile = (chatID: string) => {
  const [file, setFile] = useState<File>();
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
        setFile(undefined);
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
  const markFileSent = () => {
    if (file === undefined) return;
    sent.current = true;
    setFile(undefined);
  };
  return { file, setFile, fileDownloadURL, markFileSent };
};

export default useFile;
