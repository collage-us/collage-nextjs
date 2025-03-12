import { Menu, Button, Checkbox, Stack } from "@mantine/core";
import React from "react";
import dropdown from "/public/icons/dropdown.svg";
import Image from "next/image";
import "./filter-dropdown.css"

const FilterDropdown = ({ title, options, selectedFilters, setSelectedFilters }) => {
    const handleFilterChange = (option) => {
        setSelectedFilters((prevFilters) =>
            prevFilters.includes(option)
                ? prevFilters.filter((item) => item !== option)
                : [...prevFilters, option]
        );
    };

    return (
        <Menu shadow="md" width={220}>
            <Menu.Target>
                <Button
                    className={`filter-button ${selectedFilters.length > 0 ? "selected" : ""}`}
                    rightSection={<Image src={dropdown} alt="dropdown icon" width={16} height={16} />}
                >
                    {selectedFilters.length > 0 ? `${title}: (${selectedFilters.length})` : title}
                </Button>
            </Menu.Target>

            <Menu.Dropdown className="filter-dropdown">
                <Stack spacing={0} className="filter-stack">
                    {options.map((option) => (
                        <Menu.Item key={option} className="filter-item" onClick={() => handleFilterChange(option)}>
                            <Checkbox
                                className= "filter-checkbox"
                                label={option}
                                checked={selectedFilters.includes(option)}
                                onChange={() => handleFilterChange(option)}
                            />
                        </Menu.Item>
                    ))}
                </Stack>
            </Menu.Dropdown>
        </Menu>
    );
};

export default FilterDropdown;