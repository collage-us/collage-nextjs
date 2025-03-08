import React, { useEffect, useState } from 'react';
import { NumberInput, Select, Button } from '@mantine/core';
import { schools } from "../data/schools";
import '../(css)/signup.css';

export default function Signup2({college, setCollege, startYear, setStartYear, gradYear, setGradYear, setValid}) {

  useEffect(() => {
    if (college && startYear && gradYear) {
      setValid(true);
    } else {
      setValid(false);
    }
  }, [college, startYear, gradYear, setValid]);

  return (
    <div>
      <div style={{ marginBottom: '1rem' }}>
        <Select
          label="What's your home school?"
          placholder={college}
          data={schools}
          searchable
          required
          value={college}
          onChange={(value) => {setCollege(value)}}
          size="lg"
          styles={{
            label: {fontSize: 20, color: "#5d5d5d"}
          }}
        />

      </div>
      <br/>
      <div className='dropDownLine'>
        <div className='dropDown1'>
        <NumberInput value={startYear} onChange={setStartYear} label="Start year" size="lg" required
          styles={
            {
              label: {fontSize: 17, textAlign: 'left', alignContent: 'left', color: '#5d5d5d'},
              input: {fontSize: 20}
            }
          }
          min={2021}
          max={2025}
        />
        </div>
        <div className='dropDown2'>
        <NumberInput value={gradYear} onChange={setGradYear} label="Expected End Year" size="lg" required
          styles={
            {
              label: {fontSize: 17, textAlign: 'left', alignContent: 'left', color: '#5d5d5d'},
              input: {fontSize: 20}
            }
          }
          min={2025}
          max={2032}
        />
        </div>
      </div>
    </div>
  );
};