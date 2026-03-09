import { vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Store } from "@/store";
import ModuleManager from "@/components/modals/markets/approvals/ModuleManager";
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

const mockSetBatchApprovalForModule = vi.fn().mockResolvedValue(true);

vi.mock("@catalogworks/cdk", () => {
  const originalModule = vi.importActual("@catalogworks/cdk");
  return {
    ...originalModule,
    ZoraModuleManager: vi.fn().mockImplementation(() => {
      return {
        setBatchApprovalForModules: mockSetBatchApprovalForModule,
      };
    }),
  };
});

describe.skip("Module Manager", () => {
  it("render Module Manager copy", () => {
    const publicClient = usePublicClient();
    render(
      <Store>
        <ModuleManager
          chainId={web3State.web3.chainId}
          publicClient={publicClient}
          actionType={ModalType.CREATE_ASK}
          openModal={vi.fn()}
          dispatch={vi.fn()}
        />
      </Store>,
    );
    expect(screen.getAllByTestId("module-manager-test"));
  });

  it("render Module Manager Approval button for Catalog Contract", async () => {
    const publicClient = usePublicClient();
    render(
      <Store>
        <ModuleManager
          chainId={web3State.web3.chainId}
          publicClient={publicClient}
          actionType={ModalType.CREATE_ASK}
          openModal={vi.fn()}
          dispatch={vi.fn()}
        />
      </Store>,
    );

    expect(await screen.getByTestId("styled-btn"));
    expect(await screen.findByText(/Approve ask price contract/));
  });

  it("calls approve v3 ask module", async () => {
    const user = userEvent.setup();
    const publicClient = usePublicClient();
    render(
      <Store>
        <ModuleManager
          chainId={web3State.web3.chainId}
          publicClient={publicClient}
          actionType={ModalType.CREATE_ASK}
          openModal={vi.fn()}
          dispatch={vi.fn()}
        />
      </Store>,
    );

    await user.click(screen.getByRole("button"));
    expect(mockSetBatchApprovalForModule).toHaveBeenCalledWith(
      ["0x6170B3C3A54C3d8c854934cBC314eD479b2B29A3"],
      true,
    );
  });

  it("render Module Manager Approval button for create V3 auction modal", async () => {
    const publicClient = usePublicClient();
    render(
      <Store>
        <ModuleManager
          chainId={web3State.web3.chainId}
          publicClient={publicClient}
          actionType={ModalType.CREATE_V3_AUCTION}
          openModal={vi.fn()}
          dispatch={vi.fn()}
        />
      </Store>,
    );

    expect(await screen.getByTestId("styled-btn"));
    expect(await screen.findByText(/Approve auction contracts/));
  });
});
