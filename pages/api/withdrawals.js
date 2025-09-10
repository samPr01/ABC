import { readData, writeData } from "../../lib/jsonStorage";

export default function handler(req, res) {
  const { method } = req;

  if (method === "GET") {
    const withdrawals = readData("withdrawals.json");
    return res.status(200).json({ success: true, withdrawals });
  }

  if (method === "POST") {
    const { userId, token, amount, destinationAddress } = req.body;

    if (!userId || !token || !amount || !destinationAddress) {
      return res.status(400).json({ success: false, error: "Missing fields" });
    }

    const withdrawals = readData("withdrawals.json");
    const newWithdrawal = {
      id: Date.now(),
      userId,
      token,
      amount,
      destinationAddress,
      status: "pending",
      createdAt: new Date(),
    };

    withdrawals.push(newWithdrawal);
    writeData("withdrawals.json", withdrawals);

    return res.status(201).json({ success: true, withdrawal: newWithdrawal });
  }

  return res.status(405).json({ success: false, error: "Method not allowed" });
}
