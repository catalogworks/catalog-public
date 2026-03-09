// Hooks
import { useState, useRef, Key } from "react";
import {
  StyledDropdownContainer,
  StyledDropdownHeader,
  StyledDropdownList,
  StyledListItem,
} from "./styles";
import useCloseDropdown from "@/hooks/useCloseDropdown";

// Components
import SwitchTransition from "@/components/transitions/SwitchTransition";

const Dropdown = ({
  options,
  selected,
  setSelection,
  disabled = false,
  contained = false,
}) => {
  const [isOpen, setIsOpen] = useState(false);

  const handleClickOutside = () => {
    setIsOpen(false);
  };
  const ref = useRef<HTMLDivElement>(null);
  useCloseDropdown(ref, handleClickOutside);

  const onOptionClicked = (value: Key) => () => {
    setIsOpen(false);
    setSelection(value);
  };

  const onHeaderClicked = () => {
    if (!disabled) setIsOpen(!isOpen);
  };

  return (
    <StyledDropdownContainer ref={ref}>
      <StyledDropdownHeader
        contained={contained}
        isOpen={isOpen}
        disabled={disabled}
        selectedOption={selected}
        onClick={onHeaderClicked}
      />

      <SwitchTransition
        tKey={isOpen}
        speed={125}
        translateY={-40}
        mode="in-out"
      >
        {isOpen && (
          <StyledDropdownList>
            {options.map((option: Key) => (
              <StyledListItem
                onClick={onOptionClicked(option)}
                key={option}
                option={undefined}
              >
                {option}
              </StyledListItem>
            ))}
          </StyledDropdownList>
        )}
      </SwitchTransition>
    </StyledDropdownContainer>
  );
};

export default Dropdown;
