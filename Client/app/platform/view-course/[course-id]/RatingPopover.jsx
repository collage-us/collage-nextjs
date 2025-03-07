import React from "react";
import { Button, Popover } from "@mantine/core";
import { IconStar, IconStarFilled } from "@tabler/icons-react";
import MUIRating from "@mui/material/Rating";
import "../../search.css";
import "./class-preview.css";
import "../../course-tag.css";

const RatingPopover = ({
  opened,
  handleRate,
  setOpened,
  rated,
  difficulty,
  workload,
  enjoyability,
  comprehension,
  resumeBooster,
  setDifficulty,
  setWorkload,
  setEnjoyability,
  setComprehension,
  setResumeBooster,
}) => {
  return (
    <Popover
      width={300}
      opened={opened}
      closeOnClickOutside={false}
      closeOnEscape={false}
      onClose={() => setOpened(false)}
      trapFocus
      position="bottom"
      withArrow
      shadow="md"
    >
      <Popover.Target>
        <Button
          variant="default"
          radius="xl"
          onClick={() => setOpened(true)}
          rightSection={
            rated ? (
              <IconStarFilled size={20} stroke={1} color="#FFD700" />
            ) : (
              <IconStar size={20} stroke={1} color="gray" />
            )
          }
        >
          Rate
        </Button>
      </Popover.Target>

      <Popover.Dropdown radius="md">
        <div className="rating">
          {[
            ["Difficulty", difficulty, setDifficulty],
            ["Workload", workload, setWorkload],
            ["Enjoyability", enjoyability, setEnjoyability],
            ["Comprehension", comprehension, setComprehension],
            ["Resume Booster", resumeBooster, setResumeBooster],
          ].map(([label, value, setValue]) => (
            <div key={label} style={{ marginBottom: "1rem" }}>
              <p>{label}</p>
              <MUIRating
                name={label}
                value={value}
                onChange={(e, val) => setValue(val)}
                precision={0.5}
              />
            </div>
          ))}
          <div className="filters-footer">
            <Button
              variant="filled"
              color="#D9D9D9"
              radius="xl"
              onClick={() => handleRate()}
              size="xs"
            >
              Confirm
            </Button>
            <Button
              variant="filled"
              color="#D9D9D9"
              radius="xl"
              onClick={() => setOpened(false)}
              size="xs"
            >
              Cancel
            </Button>
          </div>
        </div>
      </Popover.Dropdown>
    </Popover>
  );
};

export default RatingPopover;
