import React, { useEffect } from "react";
import { TextInput } from "@mantine/core";
import Link from "next/link";

const Signup5 = ({
  linkedin,
  setLinkedin,
  setValid,
}) => {

  useEffect(() => {
    setValid(true);
  }, []);
  return (
    <>
      <TextInput
        value={linkedin}
        onChange={(e) => {
          setLinkedin(e.currentTarget.value);
        }}
        label="Paste LinkedIn Url (optional)"
        placeholder='www.linkedin.com/url/USERNAME'
        size='md'
        styles={{
          label: { fontSize: 18, textAlign: "left", alignContent: "left", marginBottom: "1rem" },
          input: { fontSize: 15 },
        }}
        radius="xl"
      />
      <Link
        href="https://www.linkedin.com/help/linkedin/answer/a522735"
        target="_blank"
        rel="noopener noreferrer"
        style={{
          fontSize: "14px"
        }}
      >
        How do I find my LinkedIn Account URL?
      </Link>
    </>
  );
};

export default Signup5;
