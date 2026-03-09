import type { Address } from "viem";
import { makeGqlRequest } from "../utils/makeGqlRequest";
import type { SupportedChainId } from "../types/chains";

interface GetCrContractResponse {
  squidward_: {
    cr_contract: {
      contract_address: Address;
    }[];
  };
}

export const doesCrContractExistOnSquidward = async (
  contractAddress: Address,
  chainId: SupportedChainId,
) => {
  const query = `
query GetCrContract($crc: String!, $chainId: squidward_numeric!) {
  squidward_{
    cr_contract(where: { contract_address: { _eq: $crc }, chain_id: { _eq: $chainId } } ) {
      contract_address
    }
  }
}
`;
  const data: GetCrContractResponse = await makeGqlRequest(
    query,
    {
      crc: contractAddress,
      chainId,
    },
    { isAdmin: true },
  );

  return data.squidward_.cr_contract.length > 0;
};
