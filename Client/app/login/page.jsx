'use client'

import React, { useState } from "react";
import { useRouter } from 'next/navigation';
import { Image, Title, Dialog, Text, TextInput, Button } from "@mantine/core";
import "../auth-flow.css";
import axios from "axios";
import { signIn, signOut, useSession } from "next-auth/react";


const Login = () => {
  const { data: session } = useSession();
  const [invalidLogin, setInvalidLogin] = useState(false);
  const router = useRouter();
  // const handleLogin = async () => {
  //   try {
  //     const user = await signInWithGoogle();
  //     // Send the user's ID token to the backend
  //     const idToken = await user.getIdToken();

  //     // Request Google login
  //     const response = await axios.post(
  //       "/api/login",
  //       { idToken },
  //       {
  //         headers: {
  //           "Content-Type": "application/json",
  //         },
  //       }
  //     );

  //     const data = response.data;
  //     // If user has an account or not
  //     if (data.status === "unregistered") {
  //       router.push("/signup");
  //     } else if (data.status === "success") {
  //       router.push("/platform");
  //     } else {
  //       console.error("Login error");
  //     }
  //   } catch (error) {
  //     console.error("Login failed", error);
  //     setInvalidLogin(true);
  //   }
  // };

  return (
    <div className='wrapper-login'>
      <Dialog
        opened={invalidLogin}
        withCloseButton
        onClose={() => setInvalidLogin(false)}
        size='lg'
        radius='lg'
        position={{ top: 20, left: 20 }}
      >
        <Text size='lg' style={{ marginBottom: 10 }} weight={500} color='red'>
          Please make sure to use your .edu email
        </Text>
      </Dialog>
      <div className='collageTitle'>
        <Image src='./icons/dark-logo.svg' width='20vw' />
      </div>
      <div className='wrapperBoxLogin'>
        <div className='wrapperNav'></div>
        <div className='wrapperTitle'>
          <Title order={2}>Login or Register</Title>
        </div>
        <div className='wrapperContentLogin'>
          <br />
          <div>
            {!session ? (
              <>
                <p>You are not signed in</p>
                <button onClick={() => signIn("google")}>Sign in with Google</button>
              </>
            ) : (
              <>
                <p>Signed in as {session.user.email}</p>
                <button onClick={() => signOut()}>Sign out</button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
