import { generateMetadata } from "utils/catalog/generateMetadata";
import type { NextApiRequest, NextApiResponse } from "next";

const handler = async (req: NextApiRequest, res: NextApiResponse) => {
  try {
    const { upload, address } = req.body;
    const metadata = generateMetadata({ upload, address });
    res.status(200).json(metadata);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err });
  }
};

export default handler;
