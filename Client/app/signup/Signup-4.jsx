import React, { useEffect, useState } from "react";
import { Group, Text, rem } from "@mantine/core";
import { IconUpload, IconX } from "@tabler/icons-react";
import { Dropzone, PDF_MIME_TYPE } from "@mantine/dropzone";

const Signup3 = ({ setResumeFile, setTranscriptFile, setValid }) => {
  const [resume, setResume] = useState();
  const [transcript, setTranscript] = useState();
  const [resumeText, setResumeText] = useState(
    "Click to select resume or drag here"
  );
  const [transcriptText, setTranscriptText] = useState(
    "Click to select transcript or drag here"
  );

  useEffect(() => {
    setValid(true);
  }, []);
  
  return (
    <div className='dropZone'>
      <p>Upload for more personalized advice!</p>
      <Dropzone
        multiple={false}
        style={{ height: "6rem", color: "#5d5d5d" }}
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
                  width: rem(52),
                  height: rem(52),
                  color: "var(--mantine-color-blue-6)",
                }}
                stroke={1.5}
              />
            )}
          </Dropzone.Accept>
          <Dropzone.Reject>
            <IconX
              style={{
                width: rem(52),
                height: rem(52),
                color: "var(--mantine-color-red-6)",
              }}
              stroke={1.5}
            />
          </Dropzone.Reject>
          <Dropzone.Idle>
            <IconUpload
              style={{
                width: rem(52),
                height: rem(52),
                color: "var(--mantine-color-dimmed)",
              }}
              stroke={1.5}
            />
          </Dropzone.Idle>
          <Text size='md'>{resumeText}</Text>
        </Group>
      </Dropzone>
      <Dropzone
        multiple={false}
        style={{ marginTop: '10px', height: "6rem", color: "#5d5d5d" }}
        onDrop={(files) => {
          setTranscript(files);
          setTranscriptFile(files[0]);
          setTranscriptText("Current file: " + files[0].path);
        }}
        maxSize={5 * 1024 ** 2}
        accept={PDF_MIME_TYPE}
      >
        <Group
          justify='center'
          gap='lg'
          mih={50}
          style={{ pointerEvents: "none" }}
        >
          <Dropzone.Accept>
            <IconUpload
              style={{
                width: rem(52),
                height: rem(52),
                color: "var(--mantine-color-blue-6)",
              }}
              stroke={1.5}
            />
          </Dropzone.Accept>
          <Dropzone.Reject>
            <IconX
              style={{
                width: rem(52),
                height: rem(52),
                color: "var(--mantine-color-red-6)",
              }}
              stroke={1.5}
            />
          </Dropzone.Reject>
          <Dropzone.Idle>
            <IconUpload
              style={{
                width: rem(52),
                height: rem(52),
                color: "var(--mantine-color-dimmed)",
              }}
              stroke={1.5}
            />
          </Dropzone.Idle>
          <Text size='md'>{transcriptText}</Text>
        </Group>
      </Dropzone>
    </div>
  );
  // two file inputs using the dropzone extension
};

export default Signup3;
