import React, { lazy, useEffect, useState } from "react";
import "../(css)/signup.css";
import { Group, Text, rem } from "@mantine/core";
import { IconUpload, IconX } from "@tabler/icons-react";
import { Dropzone, PDF_MIME_TYPE } from "@mantine/dropzone";

const Signup4 = ({ setResumeFile, setValid }) => {
  const [resume, setResume] = useState();
  const [resumeText, setResumeText] = useState(
    "Click to select resume or drag here"
  );
  useEffect(() => {
    setValid(true);
  }, []);

  return (
    <div className="signup-dropzone">
      <Text style={{fontWeight: "500", fontSize: "20px", marginBottom: "5px"}}>Upload resume (optional)</Text>
      <Dropzone
        label="Upload resume"
        multiple={false}
        style={{ color: "#5d5d5d" }}
        onDrop={(files) => {
          setResume(files);
          setResumeFile(files[0]);
          setResumeText("Current file: " + files[0].path);
        }}
        maxSize={5 * 1024 ** 2}
        accept={PDF_MIME_TYPE}
      >
        <Group
          justify='center'
          gap='lg'
          mih={60}
          style={{ pointerEvents: "none" }}
        >
          <Dropzone.Accept>
            {resumeText !== "Click to select a file or drag here" && (
              <IconUpload
                style={{
                  width: rem(25),
                  height: rem(25),
                  color: "var(--mantine-color-blue-6)",
                }}
                stroke={1.5}
              />
            )}
          </Dropzone.Accept>
          <Dropzone.Reject>
            <IconX
              style={{
                width: rem(25),
                height: rem(25),
                color: "var(--mantine-color-red-6)",
              }}
              stroke={1.5}
            />
          </Dropzone.Reject>
          <Dropzone.Idle>
            <IconUpload
              style={{
                width: rem(25),
                height: rem(25),
                color: "var(--mantine-color-dimmed)",
              }}
              stroke={1.5}
            />
          </Dropzone.Idle>
          <Text size='md'>{resumeText}</Text>
        </Group>
      </Dropzone>
    </div>
  );
};

export default Signup4;
