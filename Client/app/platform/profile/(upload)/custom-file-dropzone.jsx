'use client'

import React from "react";
import { Dropzone } from "@mantine/dropzone";
import { Group, Text, rem } from "@mantine/core";
import { IconFileUpload, IconX } from "@tabler/icons-react";
import "./file-upload.css";

export default function CustomFileDropzone({handleUpload, acceptType, name, innerText}) {
  return (
    <Dropzone
      multiple={false}
      onDrop={handleUpload}
      // onReject={(files) => console.log('rejected files', files)}
      maxSize={5 * 1024 ** 2}
      accept={acceptType}
      className={name}
    >
      <Group
        position='center'
        spacing='xl'
        mih={60}
        style={{ 
          pointerEvents: "none", 
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          textAlign: "center", 
          padding: "0px"
        }}
      >
        <Dropzone.Accept>
          <IconFileUpload
            style={{
              width: rem(24),
              height: rem(24),
              color: "var(--mantine-color-blue-6)",
            }}
            stroke={1.5}
          />
        </Dropzone.Accept>
        <Dropzone.Reject>
          <IconX
            style={{
              width: rem(24),
              height: rem(24),
              color: "var(--mantine-color-red-6)",
            }}
            stroke={1.5}
          />
        </Dropzone.Reject>
        <Dropzone.Idle>
          <IconFileUpload
            style={{
              width: rem(24),
              height: rem(24),
              color: "var(--mantine-color-dimmed)",
            }}
            stroke={1.5}
          />
        </Dropzone.Idle>
        <Text size='sm'>{innerText}</Text>
      </Group>
    </Dropzone>
  );
}