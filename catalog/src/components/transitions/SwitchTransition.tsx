import {
  SwitchTransition as ReactSwitchTransition,
  Transition,
} from "react-transition-group";

const SwitchTransition = ({
  tKey,
  speed = 200,
  translateY = null,
  mode = "out-in",
  onEnter = () => null,
  children,
}) => {
  const transform = translateY ? `translateY(${translateY}px)` : null;
  const transition =
    `opacity ${speed}ms ease-out` +
    (transform ? `, transform ${speed}ms ease-out` : "");

  const fade = {
    entering: {
      transform,
      opacity: 0,
    },
    entered: {
      transition,
      transform: translateY ? `translateY(0px)` : null,
      opacity: 1,
    },
    exiting: {
      transition,
      transform,
      opacity: 0,
    },
  };

  return (
    <ReactSwitchTransition mode={mode}>
      <Transition
        key={tKey}
        timeout={{ enter: speed, exit: speed }}
        onEnter={onEnter}
      >
        {(status) => <div style={{ ...fade[status] }}>{children}</div>}
      </Transition>
    </ReactSwitchTransition>
  );
};

export default SwitchTransition;
