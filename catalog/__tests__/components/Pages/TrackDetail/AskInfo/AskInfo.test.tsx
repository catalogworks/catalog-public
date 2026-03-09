import { render, screen } from "@testing-library/react";
import AskInfo from "@/components/Pages/TrackDetail/AskInfo/AskInfo";
// import { track } from './fixtures/__stubs__'

describe("default render state", () => {
  it.skip("presents `create auction` button for catalog NFTs", async () => {
    render(
      <AskInfo
        token={{}}
        actionButtonDisabled={false}
        fillingAsk={false}
        creatingOffer={false}
        removingOffer={false}
        updatingAsk={false}
        removingAsk={false}
        handleCreateOfferClick={() => {}}
        openRemoveOfferModal={() => {}}
        handleFillAskClick={() => {}}
        openUpdateAskModal={() => {}}
        openRemoveAskModal={() => {}}
      />,
    );
    await screen.findByText(/set price/i);
    await screen.findByText(/create auction/i);
  });
});
