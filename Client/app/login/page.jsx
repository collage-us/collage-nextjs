'use client'
import { auth, provider } from "@/components/firebase-client";
import { useAuth } from '@/components/auth-provider';
import React, { useEffect, useState } from "react";
import { useRouter } from 'next/navigation';
import { Image, Title, Dialog, Text, TextInput, Button } from "@mantine/core";
import "../(css)/login.css";
import { getAuth, getIdToken, signInWithPopup } from "firebase/auth";
import axios from "axios";


const Login = () => {
  const [invalidLogin, setInvalidLogin] = useState(false);
  const router = useRouter();
  const { user, loading } = useAuth();

  // useEffect(() => {
  //   if (!loading && user) {
  //     router.replace('/platform');
  //   }
  // }, [user, loading, router]);

  const handleLogin = async () => {
    try {
      const auth = getAuth()
      const result = await signInWithPopup(auth, provider);
      const user = result.user;
      // This is Firebase's JWT token
      const idToken = await user.getIdToken();
      // Request Google login
      const response = await axios.post(
        "/api/login",
        {},
        {
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${idToken}`,
          }
        }
      );
      if (response.status == 200) {
        const data = response.data;
        // If user has an account or not
        if (data.status === "unregistered") {
          router.push("/signup");
        } else if (data.status === "renew") {
          router.push("/signup?renew=true")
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
        {/* <div className='wrapperNav'></div> */}
        <div className='wrapperTitle'>
          <Title order={1}>Login or Register</Title>
        </div>
        <div className='wrapperContentLogin'>
          <TextInput
            placeholder='Full Name (optional)'
            size='lg'
            styles={{
              label: { fontSize: 24, textAlign: "left", alignContent: "left" },
              input: { fontSize: 20 },
            }}
            radius='lg'
          />
          <br />
          <TextInput
            placeholder='University Name (optional)'
            size='lg'
            styles={{
              label: { fontSize: 24, textAlign: "left", alignContent: "left" },
              input: { fontSize: 20 },
            }}
            radius='lg'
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