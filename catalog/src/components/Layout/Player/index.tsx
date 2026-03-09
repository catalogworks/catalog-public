import dynamic from "next/dynamic";

const PlayerInner = dynamic(() => import("./Player"), {
  ssr: false,
});

const Player = () => <PlayerInner />;
export default Player;
