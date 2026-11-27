import { useEffect, useState } from "react";
import addFile from "@/lib/files";

const useFile = (chatID: string) => {
  const [file, setFile] = useState<File>();
  const [fileDownloadURL, setFileDownloadURL] = useState<string>();
  useEffect(() => {
    setFileDownloadURL(undefined);
    if (file === undefined) return;
    // Ignore the result of an upload whose file was replaced or removed.
    let cancelled = false;
    addFile(file, chatID).then(
      (url) => {
        if (!cancelled) setFileDownloadURL(url);
      },
      (error) => {
        if (cancelled) return;
        console.error("File upload failed", error);
        setFile(undefined);
      },
    );
    return () => {
      cancelled = true;
    };
  }, [file, chatID]);
  return { file, setFile, fileDownloadURL };
};

export default useFile;
