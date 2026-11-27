"use client";

import { Button } from "@/components/ui/button";
import { signInWithPopup } from "@firebase/auth";
import { FirebaseError } from "@firebase/app";
import firebase from "@/lib/firebase";
import GoogleIcon from "@/components/google-icon";
import { useRouter } from "next/navigation";
import { useAuthState } from "react-firebase-hooks/auth";
import { useEffect, useState } from "react";

// Errors caused by the user closing or replacing the popup, not by a failure.
const cancelledErrorCodes = [
  "auth/popup-closed-by-user",
  "auth/cancelled-popup-request",
];

const SignInButton = () => {
  const router = useRouter();
  const [user] = useAuthState(firebase.auth);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    if (user != null) router.replace("/");
  }, [user, router]);
  return (
    <>
      <Button
        className="w-full"
        onClick={async () => {
          setError(null);
          try {
            await signInWithPopup(firebase.auth, firebase.authProvider);
          } catch (error) {
            if (
              error instanceof FirebaseError &&
              cancelledErrorCodes.includes(error.code)
            ) {
              return;
            }
            console.error("Sign-in failed", error);
            setError("Couldn't sign in. Please try again.");
          }
        }}
      >
        <GoogleIcon />
        Sign in with Google
      </Button>
      {error !== null && (
        <p className="mt-3 text-sm text-destructive">{error}</p>
      )}
    </>
  );
};

export default SignInButton;
