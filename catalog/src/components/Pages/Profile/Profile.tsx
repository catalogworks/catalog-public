// Components
import BackButton from "@/components/buttons/back/BackButton";
import AddToPlaylistModal from "@/components/modals/playlists/AddToPlaylistModal";
import StickyNavBar from "@/components/nav/StickyNavBar";
import SwitchTransition from "@/components/transitions/SwitchTransition";
import dynamic from "next/dynamic";
import { Box, Message } from "theme-ui";
import PlaylistsGrid from "./PlaylistsGrid";
import ProfileHeader from "./ProfileHeader";
import ProfileRecordsGrid from "./ProfileRecordsGrid";
import BookmarksGrid from "./BookmarksGrid";
import { StyledEditProfileButton, StyledProfile } from "./styles";

const EditProfileModal = dynamic(
  () => import("@/components/modals/EditProfileModal"),
  { ssr: false },
);

// Hooks
import { useCallback, useContext, useEffect, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useRouter } from "next/router";
import { useAccount, usePublicClient } from "wagmi";

// Context
import { ModalContext, UserContext } from "store";

// Constants
import {
  ADD_TO_PLAYLIST_MODAL,
  CONNECT_MODAL,
  PROFILE_EDIT_MODAL,
} from "@/constants/modals";
import {
  BOOKMARKS,
  BOOKMARKS_NAV_ITEM,
  CATALOG,
  CATALOG_NAV_ITEM,
  COLLECTION,
  COLLECTION_NAV_ITEM,
  OFFERS_NAV_ITEM,
  OPEN_OFFERS,
  PLAYLISTS,
  PLAYLISTS_NAV_ITEM,
  SPLITS,
  SPLITS_NAV_ITEM,
} from "@/constants/nav";
import { BASE, BASE_SEPOLIA } from "@/constants/chains";

// GQL
import { GET_USER_BY_HANDLE } from "@/gql/queries";
import {
  GetCatalogByUserIdDocument,
  GetCollectionByUserIdDocument,
  GetTokensWithOffersFromUserDocument,
  type GetUserByHandleQuery,
} from "@/types/__generated__/hasura/types";

// Utils
import {
  getAllSplitsFetcher,
  getUserBookmarksFetcher,
  getUserCatalogFetcher,
  getUserCollectionFetcher,
  getUserOffersFetcher,
} from "@/utils/profile";

// Actions
import { userFetcher, userProfileTabCountFetcher } from "@/actions/fetchers";

// Types
import type {
  Squidward_Token,
  Tracks,
  Users,
} from "@/types/__generated__/hasura/types";
import type { RecursivePartial } from "@/types/misc";
import type { ModalContextType, UserContextType } from "@/types/store";

type ProfileProps = {
  foundProfile: Users;
  isGhost: boolean;
  ghostId?: string;
  initialTab?: string;
};
type NavItem = {
  type: string;
  text: string;
  quantity?: string;
  path?: string;
};

const CHAINS_TO_IGNORE = [BASE, BASE_SEPOLIA];

const Profile = ({
  foundProfile,
  isGhost,
  ghostId,
  initialTab,
}: ProfileProps) => {
  const publicClient = usePublicClient();
  const { chain } = useAccount();
  const router = useRouter();
  const { query } = router;

  // foundProfile is a minimal user
  const [nav, setNav] = useState<string>(null);
  const [records, setRecords] = useState<RecursivePartial<Squidward_Token>[]>(
    [],
  );
  const [catalog, setCatalog] = useState<RecursivePartial<Squidward_Token>[]>(
    [],
  );
  const [collection, setCollection] = useState<
    RecursivePartial<Squidward_Token>[]
  >([]);
  const [splits, setSplits] = useState<RecursivePartial<Squidward_Token>[]>([]);
  const [offers, setOffers] = useState<RecursivePartial<Squidward_Token>[]>([]);
  const [bookmarks, setBookmarks] = useState<
    RecursivePartial<Squidward_Token>[]
  >([]);

  const [{ authenticated, isMobile, user }] =
    useContext<UserContextType>(UserContext);

  const { openModal, modalType, closeModal, isOpen } =
    useContext<ModalContextType>(ModalContext);

  const [modalTrack, setModalTrack] = useState<Tracks>(null);

  const handleAddTrackToPlaylistClick = (track: Tracks) => {
    if (authenticated) {
      setModalTrack(track);
      openModal(ADD_TO_PLAYLIST_MODAL);
    } else {
      openModal(CONNECT_MODAL);
    }
  };

  const inputId = foundProfile?.id || ghostId;

  // *** PROFILE ***
  const {
    data: profileData,
    error: fetchProfileError,
    refetch: refetchProfile,
    isLoading: profileLoading,
  } = useQuery<GetUserByHandleQuery>(
    [GET_USER_BY_HANDLE, foundProfile?.handle],
    userFetcher,
    {
      enabled: !!foundProfile?.handle && !isGhost,
    },
  );

  const {
    data: profileTabCountData,
    error: profileTabCountError,
    refetch: refetchProfileTabCount,
    isLoading: profileTabCountLoading,
  } = useQuery<{
    catalogCount: number;
    collectionCount: number;
    splitsCount: number;
    playlistsCount: number;
    offersCount: number;
    bookmarksCount: number;
  }>(["GetUserProfileTabCount", inputId], userProfileTabCountFetcher, {
    enabled: !!inputId,
    staleTime: 1000 * 60 * 1, // 1 minutes
  });

  // *** CATALOG ***
  const {
    data: catalogData,
    error: catalogErrorData,
    refetch: refetchCatalog,
    isLoading: catalogLoading,
  } = useQuery<RecursivePartial<Squidward_Token>[]>(
    [GetCatalogByUserIdDocument, foundProfile?.id],
    getUserCatalogFetcher,
    {
      enabled:
        (!!foundProfile?.id && nav === CATALOG && !isGhost) ||
        (query.tab === undefined && nav === null),
    },
  );

  // *** COLLECTION ***
  const {
    data: collectionData,
    error: collectionErrorData,
    refetch: refetchCollection,
    isLoading: collectionLoading,
  } = useQuery<RecursivePartial<Squidward_Token>[]>(
    [GetCollectionByUserIdDocument, inputId],
    getUserCollectionFetcher,
    {
      enabled:
        (!!inputId && nav === COLLECTION) ||
        (query.tab === undefined && nav === null),
    },
  );

  // *** SPLITS ***
  const {
    data: splitsData,
    error: splitsErrorData,
    refetch: refetchSplits,
    isLoading: splitsLoading,
  } = useQuery<RecursivePartial<Squidward_Token>[]>(
    ["getAllSplits", inputId],
    getAllSplitsFetcher(chain, publicClient),
    { enabled: !!inputId && nav === SPLITS },
  );

  // *** OFFERS ***
  const {
    data: offersData,
    error: offersErrorData,
    refetch: refetchOffers,
    isLoading: offersLoading,
  } = useQuery<RecursivePartial<Squidward_Token>[]>(
    [GetTokensWithOffersFromUserDocument, inputId],
    getUserOffersFetcher,
    {
      enabled: !!inputId && nav === OPEN_OFFERS,
    },
  );

  // *** BOOKMARKS ***
  const {
    data: bookmarksData,
    error: bookmarksErrorData,
    refetch: refetchBookmarks,
    isLoading: bookmarksLoading,
  } = useQuery<RecursivePartial<Squidward_Token>[]>(
    ["getBookmarksByUserId", inputId, [BASE, BASE_SEPOLIA]],
    getUserBookmarksFetcher,
    {
      enabled: !!inputId && nav === BOOKMARKS && !isGhost,
    },
  );

  const profile = useMemo<Users>(() => {
    const inputProfileData = profileData as GetUserByHandleQuery;
    return (inputProfileData?.catalog_users[0] as Users) || foundProfile;
  }, [profileData, foundProfile]);
  const loadingGridItems = () => {
    switch (nav) {
      case CATALOG:
        return catalogLoading;
      case SPLITS:
        return splitsLoading;
      case COLLECTION:
        return collectionLoading;
      case PLAYLISTS:
        return profileLoading;
      case BOOKMARKS:
        return bookmarksLoading;
      default:
        return offersLoading;
    }
  };
  const recordsError = () => {
    switch (nav) {
      case CATALOG:
        return catalogErrorData as Error;
      case SPLITS:
        return splitsErrorData as Error;
      case COLLECTION:
        return collectionErrorData as Error;
      case PLAYLISTS:
        return fetchProfileError as Error;
      case OPEN_OFFERS:
        return offersErrorData as Error;
      case BOOKMARKS:
        return bookmarksErrorData as Error;
      default:
        return null;
    }
  };

  const isOwnProfile = useMemo<boolean>(
    () => user?.id === profile?.id ?? false,
    [user, profile],
  );
  const profileImageSrc = useMemo<string>(
    () =>
      profile?.picture_uri
        ? `${profile?.picture_uri}?time=${Date.now()}`
        : null,
    [profile],
  );
  const profileId = useMemo<string>(
    () =>
      profile
        ? profile.id
        : isGhost
          ? router.query.handle?.toString().toLowerCase() ||
            router.query.id?.toString().toLowerCase()
          : null,
    [profile, isGhost, router],
  );
  const showPlaylistsTab = useMemo<boolean>(
    () =>
      !!profile?.playlists?.find((playlist) => !playlist.isPrivate) ||
      (isOwnProfile && !!profile.playlists.length),
    [profile, isOwnProfile],
  );

  const setNavItemRecordsQuantity = useCallback(
    (navItem: NavItem) => {
      switch (navItem.type) {
        case COLLECTION:
          if (profileTabCountLoading) {
            navItem.quantity = "";
          } else {
            navItem.quantity =
              profileTabCountData.collectionCount.toString() || "0";
          }
          break;
        case PLAYLISTS:
          if (profileTabCountLoading) {
            navItem.quantity = "";
          } else {
            if (profile.playlists.length > profileTabCountData.playlistsCount) {
              navItem.quantity = profile.playlists.length.toString() || "0";
            } else if (profileTabCountData.playlistsCount > 0) {
              navItem.quantity =
                profileTabCountData.playlistsCount.toString() || "0";
            } else {
              navItem.quantity = "0";
            }
          }
          break;
        case SPLITS:
          if (profileTabCountLoading) {
            navItem.quantity = "";
          } else {
            navItem.quantity =
              profileTabCountData.splitsCount.toString() || "0";
          }
          break;
        case CATALOG:
          if (profileTabCountLoading) {
            navItem.quantity = "";
          } else {
            navItem.quantity =
              profileTabCountData.catalogCount.toString() || "0";
          }
          break;
        case OPEN_OFFERS:
          if (profileTabCountLoading) {
            navItem.quantity = "";
          } else {
            navItem.quantity =
              profileTabCountData.offersCount.toString() || "0";
          }
          break;
        case BOOKMARKS:
          if (profileTabCountLoading) {
            navItem.quantity = "";
          } else {
            navItem.quantity =
              profileTabCountData.bookmarksCount.toString() || "0";
          }
          break;
        default:
          break;
      }
    },
    [profile, profileTabCountData, profileTabCountLoading],
  );

  const navItems = useMemo<NavItem[]>(() => {
    let items = [];
    if (profileTabCountData?.catalogCount) {
      setNavItemRecordsQuantity(CATALOG_NAV_ITEM);
      items = [CATALOG_NAV_ITEM, ...items];
    }
    if (profileTabCountData?.collectionCount) {
      setNavItemRecordsQuantity(COLLECTION_NAV_ITEM);
      items = [...items, COLLECTION_NAV_ITEM];
    }
    if (profileTabCountData?.bookmarksCount) {
      profileTabCountData.bookmarksCount &&
        setNavItemRecordsQuantity(BOOKMARKS_NAV_ITEM);
      items = [...items, BOOKMARKS_NAV_ITEM];
    }
    if (showPlaylistsTab) {
      items = [...items, PLAYLISTS_NAV_ITEM];
      setNavItemRecordsQuantity(PLAYLISTS_NAV_ITEM);
    }
    if (profileTabCountData?.splitsCount) {
      profileTabCountData.splitsCount &&
        setNavItemRecordsQuantity(SPLITS_NAV_ITEM);
      items = [...items, SPLITS_NAV_ITEM];
    }
    if (profileTabCountData?.offersCount) {
      profileTabCountData.offersCount &&
        setNavItemRecordsQuantity(OFFERS_NAV_ITEM);
      items = [...items, OFFERS_NAV_ITEM];
    }

    return items;
  }, [profileTabCountData, showPlaylistsTab, setNavItemRecordsQuantity]);

  const handleSetNav = (nav) => {
    setNav(nav);
    router.push(`/${profile.handle}?tab=${nav.toLowerCase()}`, undefined, {
      shallow: true,
    });
  };

  // Init default tab based on profile type
  useEffect(() => {
    if (query.tab) {
      if (query.tab === "catalog") {
        setRecords(catalog);
        setNav(CATALOG);
      }
      if (query.tab === "splits") {
        setRecords(splits);
        setNav(SPLITS);
      }
      if (query.tab === "collection") {
        setRecords(collection);
        setNav(COLLECTION);
      }
      if (query.tab === "playlists") {
        setNav(PLAYLISTS);
      }
      if (query.tab === "open_offers") {
        setRecords(offers);
        setNav(OPEN_OFFERS);
      }
      if (query.tab === "bookmarks") {
        setRecords(bookmarks);
        setNav(BOOKMARKS);
      }
    } else {
      if (!catalogLoading && catalog && catalog.length) {
        // artist profile
        setRecords(catalog);
        setNav(CATALOG);
      } else if (!splitsLoading && splits && splits?.length) {
        // curator profile
        setRecords(splits);
        setNav(SPLITS);
      } else if (!collectionLoading && collection && collection.length) {
        // listener profile
        setRecords(collection);
        setNav(COLLECTION);
      } else if (showPlaylistsTab && profile.playlists.length) {
        setNav(PLAYLISTS);
      } else {
        setRecords(offers);
        setNav(OPEN_OFFERS);
      }
    }
  }, [
    query.tab,
    catalog,
    splits,
    collection,
    offers,
    bookmarks,
    catalogLoading,
    splitsLoading,
    collectionLoading,
    showPlaylistsTab,
    profile,
  ]);

  // Switch the record grid items based on the nav
  useEffect(() => {
    if (profile && nav) {
      switch (nav) {
        case CATALOG:
          return setRecords(catalog);
        case SPLITS:
          return setRecords(splits);
        case COLLECTION:
          return setRecords(collection);
        case OPEN_OFFERS:
          return setRecords(offers);
        case BOOKMARKS:
          return setRecords(bookmarks);
      }
    }
  }, [profile, nav, catalog, splits, collection, offers, bookmarks]);

  // Fetch this profile's Catalog, Splits, Collection & Offers
  useEffect(() => {
    if (profileId) {
      if (catalogData && !catalogLoading) {
        const filteredCatalog = catalogData.filter(
          ({ track }) =>
            !track.private && !CHAINS_TO_IGNORE.includes(track.chain_id),
        );
        setCatalog(filteredCatalog);
      }

      if (collectionData && !collectionLoading) {
        const filteredCollection = collectionData.filter(
          ({ track }) =>
            !track.private && !CHAINS_TO_IGNORE.includes(track.chain_id),
        );
        setCollection(filteredCollection);
      }

      if (splitsData && !splitsLoading) {
        const filteredSplits = splitsData.filter(
          ({ track }) =>
            !track.private && !CHAINS_TO_IGNORE.includes(track.chain_id),
        );
        setSplits(filteredSplits);
      }

      if (offersData && !offersLoading) {
        const filteredOffers = offersData.filter(
          ({ track }) =>
            !track.private && !CHAINS_TO_IGNORE.includes(track.chain_id),
        );
        setOffers(filteredOffers);
      }

      if (bookmarksData && !bookmarksLoading) {
        setBookmarks(bookmarksData);
      }
    }
  }, [
    catalogData,
    collectionData,
    profileId,
    splitsData,
    offersData,
    catalogLoading,
    collectionLoading,
    splitsLoading,
    offersLoading,
    bookmarksData,
    bookmarksLoading,
  ]);

  // biome-ignore lint/correctness/useExhaustiveDependencies: refetch profile if user changes
  useEffect(() => {
    refetchProfile();
  }, [user, refetchProfile]);

  const postSubmitEdit = () => {
    closeModal();
    refetchProfile();
  };

  return (
    <StyledProfile>
      <BackButton />
      {(profile || isGhost) && (
        <>
          <ProfileHeader
            profile={profile}
            ghostId={router.query.handle || router.query.id}
          />
          <StickyNavBar
            nav={nav}
            navItems={navItems}
            setNav={handleSetNav}
            styles={{
              px: [0, 0, 0, 0],
              maxWidth: "widthSmall",
              overflowX: "scroll",
              overflowY: "hidden",
              "&::-webkit-scrollbar": {
                display: "none",
              },
              scrollbarWidth: "none",
            }}
          />

          <Box>
            <SwitchTransition tKey={nav} speed={200}>
              <Box sx={{ mt: 6, textAlign: "left" }}>
                {nav === PLAYLISTS || initialTab === PLAYLISTS ? (
                  <PlaylistsGrid profile={profile} />
                ) : nav === BOOKMARKS ? (
                  <BookmarksGrid
                    bookmarks={records as Squidward_Token[]}
                    onAddToPlaylistClick={handleAddTrackToPlaylistClick}
                  />
                ) : (
                  <ProfileRecordsGrid
                    records={records}
                    recordsLoading={loadingGridItems()}
                    error={recordsError()}
                    onAddToPlaylistClick={handleAddTrackToPlaylistClick}
                  />
                )}
              </Box>
            </SwitchTransition>
          </Box>

          {fetchProfileError && fetchProfileError instanceof Error && (
            <Message variant="error">
              Error loading user: {fetchProfileError.message}
            </Message>
          )}

          {isOpen && modalType === PROFILE_EDIT_MODAL && (
            <EditProfileModal
              profileImageSrc={profileImageSrc}
              loadingUser={!profileData?.catalog_users}
              user={profile}
              postSubmitEdit={postSubmitEdit} // TODO - fix this
            />
          )}
          {isOpen && modalType === ADD_TO_PLAYLIST_MODAL && (
            <AddToPlaylistModal track={modalTrack} userId={user?.id} />
          )}
        </>
      )}
      {isOwnProfile && !isMobile && (
        <StyledEditProfileButton
          onClick={() => openModal(PROFILE_EDIT_MODAL)}
        />
      )}
    </StyledProfile>
  );
};

export default Profile;
