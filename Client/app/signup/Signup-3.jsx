import React, { useEffect, useState } from 'react';
import { NumberInput, Select, Button, Checkbox } from '@mantine/core';
import { majors } from "../data/majors";
import '../(css)/signup.css';

const Signup3 = ({majorsSelected, setMajorsSelected, minorsSelected, setMinorsSelected, showMinor, setShowMinor, setValid}) => {

  const checkValid = (e) => {
    if (majorsSelected.some(major => major === '')){
      setValid(false);
    }
    else if (minorsSelected.length > 1 && minorsSelected.some(minor => minor === '') && showMinor === true) {
      setValid(false);
    }
    else {
      setValid(true);
    }
  }
  // Add an empty major to the array to create the major click down component
  const handleAddMajor = () => {
    if (majorsSelected.length < 3) {
      setMajorsSelected((prev) => [...prev, '']);
    }
  };

  // Remove a specific major by index when button is clicked
  const handleRemoveMajor = (index) => {
    setMajorsSelected((prev) => prev.filter((_, i) => i !== index));
  };

  // Update the array when a user selects a major, since it will be initialized to empty string when the box is created from clicking the button
  const handleMajorChange = (index, value) => {
    setMajorsSelected((prev) =>
      prev.map((major, i) => (i === index ? value : major))
    );
  };

  // Same thing but for the minors... maybe can condense logic w/ major
  const handleAddMinor = () => {
    if (minorsSelected.length < 3) {
      setMinorsSelected((prev) => [...prev, '']);
    }
  };

  const handleRemoveMinor = (index) => {
    setMinorsSelected((prev) => prev.filter((_, i) => i !== index));
  };

  const handleMinorChange = (index, value) => {
    setMinorsSelected((prev) =>
      prev.map((minor, i) => (i === index ? value : minor))
    );
  };
  useEffect((e) => {checkValid(e)}, [majorsSelected, minorsSelected])

  return <div>
      {majorsSelected.map((major, index) => (
        <div key={index} style={{ marginBottom: '1rem' }}>
          <Select
            label={`Major ${index + 1}`}
            placeholder="Select your major"
            data={majors}
            searchable
            required
            value={major}
            onChange={(value) => handleMajorChange(index, value)}
            size="lg"
          />
          {/* Only show a Remove button if there's more than one major field */}
          {majorsSelected.length > 1 && (
            <Button
              variant="outline"
              color="red"
              onClick={() => handleRemoveMajor(index)}
              style={{ marginTop: '0.5rem' }}
            >
              Remove Major
            </Button>
          )}
        </div>
      ))}

      <Button onClick={handleAddMajor} color="#8DADFF" variant="filled" disabled={majorsSelected.length >= 3}>
        + Add Another Major
      </Button>

      <div style={{ margin: '1rem 0' }}>
        <Checkbox
          label="Add Minor (optional)"
          checked={showMinor}
          onChange={(event) => setShowMinor(event.currentTarget.checked)}
        />
      </div>
      {showMinor && (
        minorsSelected.map((minor, index) => (
          <div key={index} style={{ marginBottom: '1rem' }}>
            <Select
              label={`Minor ${index + 1}`}
              placeholder="Select your minor"
              data={majors}
              searchable
              value={minor}
              onChange={(value) => handleMinorChange(index, value)}
              size="lg"
            />
            
            {minorsSelected.length == 1 && (
              <Button onClick={handleAddMinor} color="#8DADFF" variant="filled" style={{ marginTop: '0.5rem' }} disabled={minorsSelected.length >= 3}>
              + Add Another Minor
              </Button>
            )}
            {minorsSelected.length > 1 && (
              <Button
                variant="outline"
                color="red"
                onClick={() => handleRemoveMinor(index)}
                style={{ marginTop: '0.5rem' }}
              >
                Remove Minor
              </Button>
            )}
          </div>
        ))
      )}
  </div>;
  //first text input is required with Label: What's your major and year? Placeholder: Major (intended or declared)
  //next is two side by side native selects with the start and grad years, both are required
  //error occurs if end year is less than start year
};

export default Signup3;