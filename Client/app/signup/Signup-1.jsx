import React from "react";
import { TextInput, Text } from "@mantine/core";

const Signup1 = ({
  first,
  setFirst,
  last,
  setLast,
  validEntries,
  setValid,
}) => {
  const checkValid = (e) => {
    if (first !== "" && last !== "") {
      setValid(true);
    } else {
      setValid(false);
    }
  };
  return (
    <>
      <TextInput
        value={first}
        onChange={(e) => {
          setFirst(e.currentTarget.value);
          checkValid(e);
        }}
        required
        label="What's your name?"
        placeholder='First name'
        size='lg'
        styles={{
          label: { fontSize: "20px", alignSelf: "flex-start", fontWeight: "400", marginBottom: "10px", color: "#000" },
          input: { fontSize: "20px" },
        }}
        radius="md"
      />
      <TextInput
        value={last}
        onChange={(e) => {
          setLast(e.currentTarget.value);
          checkValid(e);
        }}
        required
        placeholder='Last name'
        size='lg'
        styles={{
          input: { fontSize: "20px" },
        }}
        radius="md"
      />
    </>
  );
};

export default Signup1;
