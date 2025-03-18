'use client'

import React from "react";
import { Popover, Group, Button, Text, rem } from "@mantine/core";
import { Dropzone, IMAGE_MIME_TYPE } from "@mantine/dropzone";
import { IconUpload, IconX, IconCameraPlus } from "@tabler/icons-react";
import "./personal-info.css";

export default function CameraPopover({
  opened,
  onOpen,
  onClose,
  handleImageUpload,
}) {
  return (
    <Popover
      width={300}
      opened={opened}
      closeOnClickOutside={false}
      closeOnEscape={false}
      onClose={onClose}
      trapFocus
      position="bottom"
      withArrow
      shadow="md"
    >
      {/* Popover Trigger Button */}
      <Popover.Target>
        <button onClick={onOpen} className="camera-button">
          <img src="/icons/camera-button.svg" alt="Camera" className="camera" />
          {/* <IconCameraPlus 
            style={{
              width: "80%",
              height: "80%",
              color: "#42527C",
              background: "#A0C1FF"
            }}
            className="camera" 
          /> */}
          
        </button>
      </Popover.Target>

      {/* Popover Content */}
      <Popover.Dropdown
        styles={{
          dropdown: { color: "black", backgroundColor: "white" },
        }}
        radius="md"
      >
        <Dropzone
          multiple={false}
          style={{ height: "100%", color: "#5d5d5d" }}
          onDrop={handleImageUpload}
          maxSize={5 * 1024 ** 2}
          accept={IMAGE_MIME_TYPE}
          className="resume-drop"
        >
          <Group
            position="center"
            spacing="xl"
            mih={60}
            style={{ pointerEvents: "none" }}
          >
            <Dropzone.Accept>
              <IconUpload
                style={{
                  width: rem(30),
                  height: rem(30),
                  color: "var(--mantine-color-blue-6)",
                }}
                stroke={1.5}
              />
            </Dropzone.Accept>
            <Dropzone.Reject>
              <IconX
                style={{
                  width: rem(30),
                  height: rem(30),
                  color: "var(--mantine-color-red-6)",
                }}
                stroke={1.5}
              />
            </Dropzone.Reject>
            <Dropzone.Idle>
              <IconUpload
                style={{
                  width: rem(30),
                  height: rem(30),
                  color: "var(--mantine-color-dimmed)",
                }}
                stroke={1.5}
              />
            </Dropzone.Idle>
            <Text size="md">Click or drag file here to upload photo</Text>
          </Group>
        </Dropzone>

        {/* Confirm & Cancel Buttons */}
        <div className="filters-footer">
          <div className="confirm-button">
            <Button
              styles={{ root: { color: "black" } }}
              variant="filled"
              color="#D9D9D9"
              radius="xl"
              onClick={onClose}
              size="xs"
            >
              Confirm
            </Button>
          </div>
          <div className="cancel-button">
            <Button
              styles={{ root: { color: "black" } }}
              variant="filled"
              color="#D9D9D9"
              radius="xl"
              onClick={onClose}
              size="xs"
            >
              Cancel
            </Button>
          </div>
        </div>
      </Popover.Dropdown>
    </Popover>
  );
}
