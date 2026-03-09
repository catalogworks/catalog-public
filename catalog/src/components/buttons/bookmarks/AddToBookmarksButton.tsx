// Components
import { Button, Flex, Image } from "theme-ui";
import { IconButton } from "@theme-ui/components";

// Constants
import { CONNECT_MODAL } from "@/constants/modals";

// Hooks
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useContext } from "react";

// Actions
import {
  addBookmark,
  checkBookmark,
  removeBookmark,
} from "@/actions/bookmarks";
import mixpanel from "mixpanel-browser";

// Store
import { ModalContextType, UserContextType } from "@/types/store";
import { ModalContext, UserContext } from "@/store/index";

type AddToBookmarksButtonProps = {
  trackId: string;
  version?: "trackDetail" | "gridItem" | "player";
};

const AddToBookmarksButton = ({
  trackId,
  version,
}: AddToBookmarksButtonProps) => {
  const queryClient = useQueryClient();
  const [userState] = useContext<UserContextType>(UserContext);
  const { openModal } = useContext<ModalContextType>(ModalContext);
  const { authenticated, user } = userState;
  const { data, isLoading, isError } = useQuery(
    ["checkIfBookmarked", trackId, user.id],
    () => checkBookmark(trackId, user.id),
    {
      enabled: !!trackId && !!user.id,
    },
  );

  const addToBookmarksMutation = useMutation(
    (id: string) => addBookmark(id, user.id),
    {
      onMutate: () => {
        const previousBookmark = queryClient.getQueryData([
          "checkIfBookmarked",
          trackId,
          user.id,
        ]);
        queryClient.setQueryData(["checkIfBookmarked", trackId, user.id], {
          bookmarks: [{}],
        });
        return { previousBookmark };
      },
      onSuccess: () => {
        // Invalidate query cache for check
        queryClient.invalidateQueries(["checkIfBookmarked", trackId, user.id]);
        queryClient.invalidateQueries(["getBookmarksByUserId", user.id]);
        queryClient.invalidateQueries(["GetUserProfileTabCount", user.id]);
        queryClient.invalidateQueries(["trackDetailBookmarks", trackId]);
      },
      onError: (error, variables, context) => {
        console.log("error", error);
        queryClient.setQueryData(
          ["checkIfBookmarked", trackId, user.id],
          context.previousBookmark,
        );
      },
    },
  );

  const removeFromBookmarksMutation = useMutation(
    (bookmarkId: string) => removeBookmark(bookmarkId),
    {
      onMutate: () => {
        const previousBookmark = queryClient.getQueryData([
          "checkIfBookmarked",
          trackId,
          user.id,
        ]);
        queryClient.setQueryData(["checkIfBookmarked", trackId, user.id], {
          bookmarks: [],
        });
        return { previousBookmark };
      },
      onSuccess: () => {
        // Invalidate query cache for check
        queryClient.invalidateQueries(["checkIfBookmarked", trackId, user.id]);
        queryClient.invalidateQueries(["getBookmarksByUserId", user.id]);
        queryClient.invalidateQueries(["GetUserProfileTabCount", user.id]);
        queryClient.invalidateQueries(["trackDetailBookmarks", trackId]);
      },
      onError: (error, variables, context) => {
        console.log("error", error);
        queryClient.setQueryData(
          ["checkIfBookmarked", trackId, user.id],
          context.previousBookmark,
        );
      },
    },
  );

  const isBookmarked = data?.bookmarks.length > 0;

  const handleClick = () => {
    if (!authenticated || !user.id) {
      openModal(CONNECT_MODAL);
    } else {
      if (!isBookmarked) {
        addToBookmarksMutation.mutate(trackId);
        mixpanel.track("Add to Bookmarks", {
          trackId,
        });
      } else {
        removeFromBookmarksMutation.mutate(data.bookmarks[0].id);
      }
    }
  };

  if (version === "trackDetail") {
    return (
      <Button
        onClick={handleClick}
        variant={"tertiary"}
        disabled={isError || (isLoading && authenticated)}
        sx={{
          width: 48,
          height: 48,
          flexShrink: 0,
        }}
      >
        <Flex sx={{ px: 3 }}>
          <Image
            alt="collapse"
            draggable="false"
            sx={{
              verticalAlign: "middle",
              size: 24,
              userSelect: "none",
            }}
            src={
              isBookmarked
                ? "/assets/icons/misc/bookmark-on.svg"
                : "/assets/icons/misc/bookmark-off.svg"
            }
          />
        </Flex>
      </Button>
    );
  } else if (version === "player") {
    return (
      <IconButton
        onClick={handleClick}
        disabled={isError || (isLoading && authenticated)}
        sx={{
          width: 38,
          height: 38,
          cursor: "pointer",
          userSelect: "none",
          borderRadius: "sm",
          flexShrink: 0,
          "&:hover": {
            bg: "iconButtonHoverBg",
          },
          "&:active": {
            transform: "scale(.925)",
          },
        }}
      >
        <Image
          draggable="false"
          src={
            isBookmarked
              ? "/assets/icons/misc/bookmark-on.svg"
              : "/assets/icons/misc/bookmark-off.svg"
          }
          width={24}
          height={24}
          alt="Add to bookmarks button"
          sx={{
            zIndex: "10000",
            userSelect: "none",
          }}
        />
      </IconButton>
    );
  } else {
    return (
      <IconButton
        onClick={handleClick}
        disabled={isError || (isLoading && authenticated)}
        sx={{
          width: 38,
          height: 38,
          zIndex: 50,
          cursor: "pointer",
          userSelect: "none",
          borderRadius: "sm",
          "&:hover": {
            bg: "iconButtonHoverBg",
          },
          "&:active": {
            transform: "scale(.925)",
          },
        }}
      >
        <Image
          draggable="false"
          src={
            isBookmarked
              ? "/assets/icons/misc/bookmark-on.svg"
              : "/assets/icons/misc/bookmark-off.svg"
          }
          width={24}
          height={24}
          alt="Add to bookmarks button"
          sx={{
            zIndex: "10000",
            userSelect: "none",
          }}
        />
      </IconButton>
    );
  }
};

export default AddToBookmarksButton;
