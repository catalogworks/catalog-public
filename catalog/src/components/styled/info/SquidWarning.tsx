import Banner from "./Banner";

type SquidWarningProps = {
  text: string;
};

const SquidWarning = ({ text }: SquidWarningProps) => {
  return (
    <Banner
      color="red"
      text={"We're having indexing issues right now. " + text}
      link={{
        text: "View status",
        href: "https://squidward.catalog.works",
      }}
      styles={{ mt: 5, width: "100%" }}
    />
  );
};

export default SquidWarning;
