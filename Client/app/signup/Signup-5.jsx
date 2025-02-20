import React, { useEffect } from "react";
import { TextInput } from "@mantine/core";

const Signup5 = ({
  linkedin,
  setLinkedin,
  last,
  setLast,
  validEntries,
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
        label="We need a few more things to best match you with courses, connections, and more"
        placeholder='Linkedin URL'
        size='lg'
        styles={{
          label: { fontSize: 18, textAlign: "left", alignContent: "left", marginBottom: "1rem" },
          input: { fontSize: 20 },
        }}
      />
    </>
  );
};

export default Signup5;
