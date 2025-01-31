import NextAuth from "next-auth";
import GoogleProvider from "next-auth/providers/google";

const handler = NextAuth({
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    }),
  ],
  secret: process.env.AUTH_SECRET,
  // callbacks: {
  //   async session({ session, token }) {
  //     // Add custom data to the session (optional)
  //     session.user.id = token.sub; // Add user ID to the session
  //     return session;
  //   },
  //   async jwt({ token, user }) {
  //     // Add custom data to the JWT token (optional)
  //     if (user) {
  //       token.id = user.id;
  //     }
  //     return token;
  //   },
  // },
});

export { handler as GET, handler as POST };
