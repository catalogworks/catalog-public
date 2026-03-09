import { vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import RemoveAskModal from "@/components/modals/markets/asks/RemoveAskModal";
import { Store } from "@/store";

export const cnft = {
  nftAddress: "0x775B572e0CEB816625Af9779Bb686A8b47975876",
  nftId: "40",
  nftOwner: "0x25a1735D2490F8f6a72874B8d1084E0745DC01f2",
  isCNFT: true,
};

export const znft = {
  nftId: "5316",
  nftAddress: "0x7C2668BD0D3c050703CEcC956C11Bd520c26f7d4",
  nftOwner: "0xE75906b48ed2C33e06BF6673340e0FdF20AAbb82",
  isCNFT: false,
};

const mockRemoveAskV3 = vi.fn().mockResolvedValue({
  wait: () => new Promise((resolve) => setTimeout(resolve, 3000)),
});

const mockRemoveAsk = vi.fn().mockResolvedValue({
  wait: () => new Promise((resolve) => setTimeout(resolve, 3000)),
});

vi.mock("@catalogworks/cdk", () => {
  const originalModule = vi.importActual("@catalogworks/cdk");
  return {
    ...originalModule,
    AsksV11: vi.fn().mockImplementation(() => {
      return {
        cancelAsk: mockRemoveAskV3,
      };
    }),
  };
});

vi.mock("@zoralabs/zdk", () => {
  const originalModule = vi.importActual("@zoralabs/zdk");
  return {
    ...originalModule,
    Zora: vi.fn().mockImplementation(() => {
      return {
        removeAsk: mockRemoveAsk,
      };
    }),
  };
});

describe.skip("RemoveAskModal", () => {
  it("shows copy", async () => {
    render(
      <Store>
        <RemoveAskModal
          nftId={cnft.nftId}
          nftAddress={cnft.nftAddress}
          removingAsk={false}
          isV3Ask={true}
          setRemovingAsk={vi.fn()}
          refetchNft={vi.fn()}
          dispatch={vi.fn()}
        />
      </Store>,
    );
    expect(screen.getByTestId("modal-desc"));
    expect(screen.getByTestId("styled-btn"));
  });

  it("calls remove ask v3", async () => {
    const user = userEvent.setup();
    render(
      <Store>
        <RemoveAskModal
          nftId={cnft.nftId}
          nftAddress={cnft.nftAddress}
          removingAsk={false}
          isV3Ask={true}
          setRemovingAsk={vi.fn()}
          refetchNft={vi.fn()}
          dispatch={vi.fn()}
        />
      </Store>,
    );
    await user.click(screen.getByRole("button"));
    expect(mockRemoveAskV3).toHaveBeenCalledWith(cnft.nftAddress, cnft.nftId);
  });

  it("calls remove ask og", async () => {
    const user = userEvent.setup();
    render(
      <Store>
        <RemoveAskModal
          nftId={znft.nftId}
          nftAddress={znft.nftAddress}
          removingAsk={false}
          isV3Ask={false}
          setRemovingAsk={vi.fn()}
          refetchNft={vi.fn()}
          dispatch={vi.fn()}
        />
      </Store>,
    );
    await user.click(screen.getByRole("button"));
    expect(mockRemoveAsk).toHaveBeenCalledWith(znft.nftId);
  });
});
