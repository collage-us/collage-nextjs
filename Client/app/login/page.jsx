'use client'

import React, { useState } from "react";
import { useRouter } from 'next/navigation';
import { Image, Title, Dialog, Text, TextInput, Button } from "@mantine/core";
import "../auth-flow.css";
import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider, signInWithPopup } from "firebase/auth";
import axios from "axios";

const firebaseConfig = {
  apiKey: "AIzaSyDc5B7m__Z77iTyQYmb9cXxrn7Bo3a9C18",
  authDomain: "collage-849c3.firebaseapp.com",
  projectId: "collage-849c3",
  storageBucket: "collage-849c3.appspot.com",
  messagingSenderId: "302505148937",
  appId: "1:302505148937:web:05f9caf3eb3bf860ac2ed8",
  measurementId: "G-FZFTH0MVNY",
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);

const signInWithGoogle = async () => {
  const provider = new GoogleAuthProvider();
  const result = await signInWithPopup(auth, provider);
  return result.user; // Contains user information
};

const Login = () => {
  const [invalidLogin, setInvalidLogin] = useState(false);
  const router = useRouter();
  const handleLogin = async () => {
    try {
      const provider = new GoogleAuthProvider();
      console.log("created google auth provider");
      const result = await signInWithPopup(auth, provider);
      console.log("signin done");
      const user = result.user;
      console.log("the user is ", user);
      // This is Firebase's JWT token
      const idToken = await user.getIdToken();
      console.log("the user token is ", idToken);

      // Request Google login
      const response = await axios.post(
        "/api/login",
        { work: "wow" },
        {
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${idToken}`,
          }
        }
      );
      if (response.ok) {
        const data = response.data;
        console.log(data)
        // If user has an account or not
        if (data.status === "unregistered") {
          router.push("/signup");
        } else if (data.status === "success") {
          router.push("/platform");
        }
      }
    } catch (error) {
      console.error("Login failed", error);
      setInvalidLogin(true);
    }
  };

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
          <TextInput
            placeholder='Full Name (optional)'
            size='lg'
            styles={{
              label: { fontSize: 24, textAlign: "left", alignContent: "left" },
              input: { fontSize: 20 },
            }}
          />
          <br />
          <TextInput
            placeholder='University Name (optional)'
            size='lg'
            styles={{
              label: { fontSize: 24, textAlign: "left", alignContent: "left" },
              input: { fontSize: 20 },
            }}
          />
          <br />
          <Button
            variant='default'
            fullWidth
            size='lg'
            radius='xl'
            leftSection={<img src='./images/google-logo.png'/>}
            rightSection={<span />}
            onClick={() => handleLogin()}
          >
            Continue with Google
          </Button>
        </div>
      </div>
    </div>
  );
};

export default Login;