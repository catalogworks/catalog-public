import { useEffect, useState } from "react";
import { StyledGasDisplay } from "./styles";
import { useEstimateFeesPerGas } from "wagmi";

const GasPrice = () => {
  const { data, isLoading, isError } = useEstimateFeesPerGas({ chainId: 1 });
  const gasPrice = Number(Number(data?.formatted?.maxFeePerGas).toFixed(0));
  const [avgGasPrice, setAvgGasPrice] = useState(0);

  useEffect(() => {
    setAvgGasPrice(!isLoading && !isError ? gasPrice : 0);
  }, [gasPrice, isError, isLoading]);

  return <StyledGasDisplay avgGasPrice={avgGasPrice} />;
};

export default GasPrice;
