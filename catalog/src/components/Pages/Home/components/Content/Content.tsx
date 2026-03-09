// Components
import { Box } from "theme-ui";
import AllRecords from "./Filters/AllRecords";
import Artists from "./Artists";
import Auctions from "./Filters/Auctions";
import BuyNow from "./Filters/BuyNow";
import SwitchTransition from "@/components/transitions/SwitchTransition";
import AddToPlaylistModal from "@/components/modals/playlists/AddToPlaylistModal";

// Hooks
import {
  useState,
  useContext,
  Dispatch,
  SetStateAction,
  useRef,
  useEffect,
} from "react";

// Context
import { UserContext, ModalContext } from "@/store";

// Constants
import { ADD_TO_PLAYLIST_MODAL, CONNECT_MODAL } from "@/constants/modals";

// Types
import { NavTypes, RecordFilterTypes, SortTypes } from "@/types/enums/nav";
import { Tracks } from "@/types/__generated__/hasura/types";
import { ModalContextType, UserContextType } from "@/types/store";

type ContentProps = {
  isMobile: boolean;
  nav: NavTypes;
  filter: RecordFilterTypes;
  sorting: SortTypes;
  setTracks: Dispatch<SetStateAction<Tracks[]>>;
};

const Content = ({
  isMobile,
  nav,
  filter,
  sorting,
  setTracks,
}: ContentProps) => {
  const [modalTrack, setModalTrack] = useState<Tracks>(null);
  const [userState] = useContext<UserContextType>(UserContext);
  const { isOpen, modalType, openModal } =
    useContext<ModalContextType>(ModalContext);
  const { authenticated, user } = userState;

  const handleAddTrackToPlaylistClick = (track: Tracks) => {
    if (authenticated) {
      setModalTrack(track);
      openModal(ADD_TO_PLAYLIST_MODAL);
    } else {
      openModal(CONNECT_MODAL);
    }
  };

  const containerRef = useRef(null);
  const hasMounted = useRef(false);
  //scroll up to the top of the container when sorting changes
  useEffect(() => {
    if (hasMounted.current) {
      const top = containerRef.current.getBoundingClientRect().top;
      const offsetTop = top + window.scrollY - 100; // 50 px from main nav + 50 px from sticky nav
      window.scrollTo({ top: offsetTop, behavior: "smooth" });
    } else {
      hasMounted.current = true;
    }
  }, [sorting]);

  return (
    <Box
      sx={{
        bg: isMobile ? "surface1" : "background",
        position: "relative",
        pb: [6, 6],
        zIndex: 90,
        minHeight: "calc(100vh - 98px)",
      }}
    >
      <SwitchTransition tKey={nav} speed={200}>
        <Box variant="layouts.lg" ref={containerRef} sx={{ pt: [5, 6] }}>
          <SwitchTransition tKey={filter} speed={150}>
            {isOpen && modalType === ADD_TO_PLAYLIST_MODAL && (
              <AddToPlaylistModal track={modalTrack} userId={user?.id} />
            )}
            {nav === NavTypes.RECORDS &&
              (filter === RecordFilterTypes.ALL ? (
                <AllRecords
                  handleAddTrackToPlaylistClick={handleAddTrackToPlaylistClick}
                  setParentTracks={setTracks}
                  sorting={sorting}
                  user={user}
                />
              ) : filter === RecordFilterTypes.AUCTIONS ? (
                <Auctions
                  handleAddTrackToPlaylistClick={handleAddTrackToPlaylistClick}
                  setParentTracks={setTracks}
                  user={user}
                  sorting={sorting}
                />
              ) : (
                <BuyNow
                  handleAddTrackToPlaylistClick={handleAddTrackToPlaylistClick}
                  setParentTracks={setTracks}
                  sorting={sorting}
                  user={user}
                />
              ))}
          </SwitchTransition>

          {nav === NavTypes.ARTISTS && (
            <Artists
              filter={filter} // unused rn
              sorting={sorting}
            />
          )}
        </Box>
      </SwitchTransition>
    </Box>
  );
};

export default Content;
