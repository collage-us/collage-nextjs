import React, { useEffect } from "react";
import { Text } from '@mantine/core';
import { DateInput } from '@mantine/dates';
import dayjs from 'dayjs';

const Signup6 = ({
  registrationDate,
  setRegistrationDate,
  setValid,
}) => {

  useEffect(() => {
    setValid(true);
  }, []);
  return (
    <>
      <Text style={{fontWeight: "500", fontSize: "18px", marginBottom: "5px"}}>When is your course registration date? (optional)</Text>
      <DateInput
        valueFormat="YYYY-MM-DD"
        value={registrationDate ? dayjs(registrationDate).toDate() : null}
        onChange={(date) => setRegistrationDate(date ? dayjs(date).format("YYYY-MM-DD") : "")}
        placeholder="Select a date"
      />
    </>
  );
};

export default Signup6;
