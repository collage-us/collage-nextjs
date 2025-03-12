import { Menu, Button, Stack } from "@mantine/core";
import React, { useState } from "react";
import dropdown from "/public/icons/dropdown.svg";
import Image from "next/image";
import "./filter-dropdown.css";

const SortDropdown = ({ setSortOption }) => {
    const [selectedSort, setSelectedSort] = useState("Sort");

    const handleSort = (option) => {
        if(option == selectedSort){
            option = "Sort"
        }
        setSelectedSort(option);
        setSortOption(option);
        // TODO: Handle rating vs preferences sort
    };

    return (
        <Menu shadow="md" width={200}>

            <Menu.Target>
                <Button
                    className={`filter-button ${selectedSort !== "Sort" ? "selected" : ""}`}
                    rightSection={<Image src={dropdown} alt="dropdown icon" width={16} height={16} />}
                    variant={selectedSort !== "Sort" ? "filled" : "outline"}
                    color={selectedSort !== "Sort" ? "blue" : "gray"}
                >
                    {selectedSort !== "Sort" ? `Sorted by ${selectedSort}` : "Sort"}
                </Button>
            </Menu.Target>


            <Menu.Dropdown className="filter-dropdown">
                <Stack className="filter-stack">
                    <Menu.Item className="filter-item" onClick={() => handleSort("Rating")}>Sort by Rating</Menu.Item>
                    <Menu.Item className="filter-item"  onClick={() => handleSort("Popularity")}>Sort by Popularity</Menu.Item>
                </Stack>
            </Menu.Dropdown>
        </Menu>
    );
};

export default SortDropdown;