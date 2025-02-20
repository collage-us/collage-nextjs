import { AuthProvider } from "@/components/auth-provider";
import { Geist, Geist_Mono } from "next/font/google";
import { MantineProvider } from "@mantine/core";
import { GoogleOAuthProvider } from "@react-oauth/google";
import "./globals.css";
import '@mantine/core/styles.css';
import '@mantine/dropzone/styles.css';
import '@mantine/dates/styles.css';


const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata = {
  title: "Collage",
  description: "Build your college experience",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className={`${geistSans.variable} ${geistMono.variable}`}>
        <AuthProvider>
          <MantineProvider withGlobalStyles withNormalizeCSS>
            <GoogleOAuthProvider clientId="302505148937-crgfo4fb3b9r8aboosgdn50tg1ordufc.apps.googleusercontent.com">
              {children}
            </GoogleOAuthProvider>
          </MantineProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
