import { vi } from "vitest";
import userEvent from "@testing-library/user-event";
import { render, screen } from "@testing-library/react";
import Erc721Helper from "@/components/modals/markets/approvals/Erc721Helper";
import { Store } from "@/store";
import { ModalType } from "@/types/enums/modalType";
import { usePublicClient } from "wagmi";

export const web3State = {
  web3: {
    chainId: 4,
    tokens: [
      {
        address: "0xc02aaa39b223fe8d0a0e5c4f27ead9083c756cc2",
        balance: 0.81536,
        decimals: 18,
        name: "Wrapped Ether",
        symbol: "WETH",
      },
      {
        address: "0xc7ad46e0b8a400bb3c915120d284aafba8fc4735",
        balance: 41.431,
        decimals: 18,
        name: "Dai",
        symbol: "DAI",
      },
    ],
    address: "0xE75906b48ed2C33e06BF6673340e0FdF20AAbb82",
  },
  walletConnect: null,
  loading: false,
  error: null,
};

const mockSetApprovalForAll = vi.fn().mockResolvedValue(true);
const mockSetApprovalForAllZora = vi.fn().mockResolvedValue(true);

vi.mock("@catalogworks/cdk", () => {
  const originalModule = vi.importActual("@catalogworks/cdk");

  return {
    ...originalModule,
    Catalog: vi.fn().mockImplementation(() => {
      return {
        setApprovalForAll: mockSetApprovalForAll,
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
        setApprovalForAll: mockSetApprovalForAllZora,
      };
    }),
  };
});
describe.skip("Erc721Helper Modal", () => {
  it("render erc721helper copy", async () => {
    const publicClient = usePublicClient();
    render(
      <Store>
        <Erc721Helper
          chainId={web3State.web3.chainId}
          publicClient={publicClient}
          actionType={ModalType.CREATE_ASK}
          isCNFT={true}
          openModal={vi.fn()}
          dispatch={vi.fn()}
        />
      </Store>,
    );

    expect(screen.getByTestId("erc721-helper-copy")).toBeVisible();
    expect(
      await screen.findByText(/We've moved to new smart contracts!/),
    ).toBeVisible();
  });

  it("render erc721helper Approval button for Catalog Contract", async () => {
    const publicClient = usePublicClient();
    render(
      <Store>
        <Erc721Helper
          chainId={web3State.web3.chainId}
          publicClient={publicClient}
          actionType={ModalType.CREATE_ASK}
          isCNFT={true}
          openModal={vi.fn()}
          dispatch={vi.fn()}
        />
      </Store>,
    );

    expect(await screen.getByTestId("styled-btn")).toBeVisible();
    expect(await screen.findByText(/Approve Catalog records/)).toBeVisible();
  });

  it("render erc721helper Approval button for Zora Contract", async () => {
    const publicClient = usePublicClient();
    render(
      <Store>
        <Erc721Helper
          chainId={web3State.web3.chainId}
          publicClient={publicClient}
          actionType={ModalType.CREATE_ASK}
          isCNFT={false}
          openModal={vi.fn()}
          dispatch={vi.fn()}
        />
      </Store>,
    );

    expect(await screen.getByTestId("styled-btn")).toBeVisible();
    expect(
      await screen.findByText(/Approve legacy Catalog records/),
    ).toBeVisible();
  });

  it("calls approve erc721helper for catalog module", async () => {
    const user = userEvent.setup();
    const publicClient = usePublicClient();
    render(
      <Store>
        <Erc721Helper
          chainId={web3State.web3.chainId}
          publicClient={publicClient}
          actionType={ModalType.CREATE_ASK}
          isCNFT={true}
          openModal={vi.fn()}
          dispatch={vi.fn()}
        />
      </Store>,
    );

    await user.click(screen.getByRole("button"));
    expect(mockSetApprovalForAll).toHaveBeenCalledWith(
      "0x909e9efE4D87d1a6018C2065aE642b6D0447bc91",
      true,
    );
  });

  it("calls approve erc721helper for zora module", async () => {
    const user = userEvent.setup();
    const publicClient = usePublicClient();
    render(
      <Store>
        <Erc721Helper
          chainId={web3State.web3.chainId}
          publicClient={publicClient}
          actionType={ModalType.CREATE_ASK}
          isCNFT={false}
          openModal={vi.fn()}
          dispatch={vi.fn()}
        />
      </Store>,
    );

    await user.click(screen.getByRole("button"));
    expect(mockSetApprovalForAll).toHaveBeenCalledWith(
      "0x909e9efE4D87d1a6018C2065aE642b6D0447bc91",
      true,
    );
  });
});
