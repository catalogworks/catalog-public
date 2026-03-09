import { toHex } from "viem";
import { submit7702UpgradeQueue } from "../../config/queue";
import {
    Submit7702UpgradeBodySchema,
    type Submit7702UpgradeBody
} from "../../types/bodies/submit7702Upgrade";
import { createEngineEndpoint } from "./common";


const buildSubmit7702UpgradeJobData = (body: Submit7702UpgradeBody) => {
    return {
        userId: body.userId,
        upgradingAddress: body.upgradingAddress,
        upgradeSignature: {
            address: body.upgradeSignature.address,
            chainId: typeof body.upgradeSignature.chainId === "string"
                ? toHex(Number.parseInt(body.upgradeSignature.chainId))
                : toHex(body.upgradeSignature.chainId),
            nonce: typeof body.upgradeSignature.nonce === "string"
                ? toHex(Number.parseInt(body.upgradeSignature.nonce))
                : toHex(body.upgradeSignature.nonce),
            r: body.upgradeSignature.r,
            s: body.upgradeSignature.s,
            v: typeof body.upgradeSignature.v === "string"
                ? toHex(Number.parseInt(body.upgradeSignature.v))
                : toHex(body.upgradeSignature.v),
            yParity: typeof body.upgradeSignature.yParity === "string"
                ? toHex(Number.parseInt(body.upgradeSignature.yParity))
                : toHex(body.upgradeSignature.yParity)
        },
        uuid: body.uuid,
        chainId: typeof body.chainId === "string" ? Number.parseInt(body.chainId) : body.chainId
    };
}


export const submit7702UpgradeRoute = createEngineEndpoint({
    route: "/submit7702Upgrade",
    queue: submit7702UpgradeQueue,
    jobType: "Submit7702Upgrade",
    bodySchema: Submit7702UpgradeBodySchema,
    summary: "submit a request to upgrade an EOA to 7702 with a signature",
    description:
        "submits a request to upgrade an EOA to 7702 with a signature, creating a job and submits to queue",
    jobDataBuilder: buildSubmit7702UpgradeJobData,
    artistOrLabelCheck: false,
});