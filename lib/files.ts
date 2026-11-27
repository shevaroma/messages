import { getDownloadURL, ref, uploadBytes } from "@firebase/storage";
import firebase from "@/lib/firebase";

const addFile = async (file: File, chatID: string) => {
  const result = await uploadBytes(
    ref(firebase.storage, `files/${chatID}/${crypto.randomUUID()}-${file.name}`),
    file,
  );
  return getDownloadURL(result.ref);
};

export default addFile;
