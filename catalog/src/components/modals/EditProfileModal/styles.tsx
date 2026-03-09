import { Field, Flex, Text, Textarea } from "theme-ui";
import Image from "next/legacy/image";

type StyledProfilePictureProps = {
  src: string;
};

export const StyledProfilePicture = ({ src }: StyledProfilePictureProps) => (
  <Image
    alt="Your profile picture"
    priority
    src={src}
    quality={50}
    width={300}
    height={300}
    layout="fixed"
    objectFit="cover"
    loading="eager"
    sx={{
      borderRadius: "round",
      border: "2px solid", // todo - fix this hoverstate
      borderColor: "border2",
      "&:hover": {
        borderColor: "border3",
      },
    }}
  />
);

type StyledEditProfilePictureTextProps = {
  onClick: () => void;
  onMouseEnter: () => void;
};

export const StyledEditProfilePictureText = ({
  onClick,
  onMouseEnter,
}: StyledEditProfilePictureTextProps) => (
  <Text
    as="div"
    onClick={onClick}
    onMouseEnter={onMouseEnter}
    sx={{
      zIndex: 10000,
      position: "absolute",
      textShadow: "1px 1px 4px black",
      userSelect: "none",
      cursor: "pointer",
      color: "text3",
      fontSize: 4,
    }}
  >
    Edit profile picture
  </Text>
);

type StyledProfilePictureInputProps = {
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  disabled: boolean;
  onMouseEnter: () => void;
  onMouseLeave: () => void;
};

export const StyledProfilePictureInput = ({
  onChange,
  disabled,
  onMouseEnter,
  onMouseLeave,
}: StyledProfilePictureInputProps) => (
  <Field
    id="avatarInput"
    label=""
    name=""
    type="file"
    accept="image/*"
    onChange={onChange}
    disabled={disabled}
    onMouseEnter={onMouseEnter}
    onMouseLeave={onMouseLeave}
    sx={{
      whiteSpace: "pre-wrap",
      position: "absolute",
      top: "0",
      left: "0",
      m: 0,
      height: "100%",
      opacity: "1",
      borderRadius: "round",
      textIndent: "-999em",
      cursor: "pointer",
    }}
  />
);

type StyledNameInputProps = {
  label: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  disabled: boolean;
};

export const StyledNameInput = ({
  label,
  value,
  onChange,
  disabled,
}: StyledNameInputProps) => (
  <Field
    label={label}
    name="name"
    required
    value={value}
    onChange={onChange}
    disabled={disabled}
    autoComplete="off"
  />
);

type StyledDescriptionInputProps = {
  value: string;
  onChange: (e: React.ChangeEvent<HTMLTextAreaElement>) => void;
  disabled: boolean;
};

export const StyledDescriptionInput = ({
  value,
  onChange,
  disabled,
}: StyledDescriptionInputProps) => (
  <Field
    label="Description"
    name="description"
    placeholder=""
    as={Textarea}
    rows={4}
    value={value}
    onChange={onChange}
    disabled={disabled}
    sx={{
      whiteSpace: "pre-wrap",
      resize: "none",
      maxWidth: "100%",
      width: "100%",
    }}
  />
);

type StyledAddLinkButtonProps = {
  onClick: () => void;
};

export const StyledAddLinkButton = ({ onClick }: StyledAddLinkButtonProps) => (
  <Flex
    onClick={onClick}
    variant="hovers.hoverOne"
    sx={{
      display: "inline-flex",
      cursor: "pointer",
      mt: 3,
      mb: 5,
    }}
  >
    <Image
      width={16}
      height={16}
      src="/assets/icons/misc/plus.svg"
      alt="Plus"
    />
    <Text as="div" ml={2}>
      Add link
    </Text>
  </Flex>
);

type StyledImageErrorProps = {
  message: string;
};

export const StyledImageError = ({ message }: StyledImageErrorProps) => (
  <Flex
    sx={{
      mt: 10,
      justifyContent: "center",
      alignItems: "center",
    }}
  >
    <Text as="div" color="red">
      {message}
    </Text>
  </Flex>
);
