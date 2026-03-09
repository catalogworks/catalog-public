import SwitchTransition from "@/components/transitions/SwitchTransition";

export default function Paginator({ children, pageIndex }) {
  // Handle a an accidental Paginating with only one page
  if (![...children])
    throw new Error(`Intialize Paginator with more than one page`);

  const pages = [...children];

  return (
    <>
      <SwitchTransition tKey={pageIndex} speed={369}>
        {pages[pageIndex]}
      </SwitchTransition>
    </>
  );
}
