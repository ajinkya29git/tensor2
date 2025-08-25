import React, { useState } from "react";
import axios from "axios";

const currencyOptions = ["USD", "EUR", "GBP", "JPY"];
const tokenOptions = ["PUT", "CALL"];
const periodOptions = ["D", "W", "M", "Y"];

const initialTradeNode = {
  tradeHeader: {
    tradeDate: { id: "tradeDateId", value: "" },
    clearedDate: { id: "clearedDateId", value: "" },
  },
  product: {
    "@type": "FxOption",
    effectiveDate: { id: "effectiveDateId", value: "" },
    tenorPeriod: { periodMultiplier: 1, period: "Y", id: "PERIOD_3M" },
    americanExercise: { id: "americanExerciseId", expiryDate: "" },
    putCurrencyAmount: { currency: "USD", amount: "" },
    callCurrencyAmount: { currency: "EUR", amount: "" },
    token: "PUT",
    strike: { rate: "" },
    spotRate: "",
    premium: [{ "payment Amount": { currency: "USD", amount: "" } }],
    cashSettlement: { settlementCurrency: "USD" },
  },
  id: "",
};

export default function FXOptionForm() {
  const [trades, setTrades] = useState([{ ...initialTradeNode }]);
  const [responses, setResponses] = useState({});

  const handleAddTrade = () => setTrades([...trades, { ...initialTradeNode }]);

  const handleRemoveTrade = (index) => {
    const updatedTrades = trades.filter((_, i) => i !== index);
    setTrades(updatedTrades);
    const updatedResponses = { ...responses };
    delete updatedResponses[index];
    setResponses(updatedResponses);
  };

  const handleChange = (index, path, value) => {
    const updatedTrades = trades.map((trade, i) => {
      if (i !== index) return trade;
      const newTrade = { ...trade };
      const keys = path.split(".");
      let obj = newTrade;
      for (let j = 0; j < keys.length - 1; j++) {
        obj = obj[keys[j]];
      }
      obj[keys[keys.length - 1]] = value;
      return newTrade;
    });
    setTrades(updatedTrades);
  };

  const handlePriceTrade = async (index) => {
    try {
      const tradeData = trades[index];
      const response = await axios.post(
        "http://your-backend-api/pricing",
        tradeData
      );
      setResponses((prev) => ({ ...prev, [index]: response.data }));
    } catch (error) {
      console.error("Pricing API error:", error);
      setResponses((prev) => ({ ...prev, [index]: { error: "Pricing failed" } }));
    }
  };

  const fields = [
    {
      label: "Trade ID",
      path: "id",
      type: "text",
    },
    {
      label: "Trade Date",
      path: "tradeHeader.tradeDate.value",
      type: "date",
    },
    {
      label: "Cleared Date",
      path: "tradeHeader.clearedDate.value",
      type: "date",
    },
    {
      label: "Effective Date",
      path: "product.effectiveDate.value",
      type: "date",
    },
    {
      label: "Expiry Date",
      path: "product.americanExercise.expiryDate",
      type: "date",
    },
    {
      label: "Put Currency",
      path: "product.putCurrencyAmount.currency",
      type: "select",
      options: currencyOptions,
    },
    {
      label: "Put Amount",
      path: "product.putCurrencyAmount.amount",
      type: "number",
    },
    {
      label: "Call Currency",
      path: "product.callCurrencyAmount.currency",
      type: "select",
      options: currencyOptions,
    },
    {
      label: "Call Amount",
      path: "product.callCurrencyAmount.amount",
      type: "number",
    },
    {
      label: "Token",
      path: "product.token",
      type: "select",
      options: tokenOptions,
    },
    {
      label: "Strike Rate",
      path: "product.strike.rate",
      type: "number",
    },
    {
      label: "Spot Rate",
      path: "product.spotRate",
      type: "number",
    },
    {
      label: "Premium Amount",
      path: "product.premium.0.payment Amount.amount",
      type: "number",
    },
    {
      label: "Premium Currency",
      path: "product.premium.0.payment Amount.currency",
      type: "select",
      options: currencyOptions,
    },
    {
      label: "Settlement Currency",
      path: "product.cashSettlement.settlementCurrency",
      type: "select",
      options: currencyOptions,
    },
    {
      label: "Tenor Period",
      path: "product.tenorPeriod.period",
      type: "select",
      options: periodOptions,
    },
  ];

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">FX Option Trades</h1>
      <div className="overflow-x-auto">
        <table className="min-w-full border border-gray-300">
          <thead>
            <tr className="bg-gray-100">
              <th className="border px-2 py-1">Field</th>
              {trades.map((_, idx) => (
                <th key={idx} className="border px-2 py-1">
                  Trade {idx + 1}{" "}
                  <button
                    onClick={() => handleRemoveTrade(idx)}
                    className="ml-2 text-red-500 font-bold"
                  >
                    &times;
                  </button>
                </th>
              ))}
              <th className="border px-2 py-1">
                <button
                  onClick={handleAddTrade}
                  className="px-2 py-1 bg-green-500 text-white rounded"
                >
                  + Add Trade
                </button>
              </th>
            </tr>
          </thead>
          <tbody>
            {fields.map((field) => (
              <tr key={field.path}>
                <td className="border px-2 py-1 font-medium">{field.label}</td>
                {trades.map((trade, idx) => {
                  const keys = field.path.split(".");
                  let value = trade;
                  for (const k of keys) {
                    value = value?.[k] ?? "";
                  }

                  return (
                    <td key={idx} className="border px-2 py-1">
                      {field.type === "select" ? (
                        <select
                          value={value}
                          onChange={(e) =>
                            handleChange(idx, field.path, e.target.value)
                          }
                          className="border px-1 py-1 w-full"
                        >
                          {field.options.map((opt) => (
                            <option key={opt} value={opt}>
                              {opt}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <input
                          type={field.type}
                          value={value}
                          onChange={(e) =>
                            handleChange(idx, field.path, e.target.value)
                          }
                          className="border px-1 py-1 w-full"
                        />
                      )}
                    </td>
                  );
                })}
                <td className="border px-2 py-1"></td>
              </tr>
            ))}
            <tr>
              <td className="border px-2 py-1 font-medium">Actions</td>
              {trades.map((_, idx) => (
                <td key={idx} className="border px-2 py-1">
                  <button
                    onClick={() => handlePriceTrade(idx)}
                    className="px-2 py-1 bg-blue-500 text-white rounded"
                  >
                    Get Pricing Data
                  </button>
                </td>
              ))}
              <td className="border px-2 py-1"></td>
            </tr>
          </tbody>
        </table>
      </div>

      <div className="mt-6 space-y-4">
        {trades.map((_, idx) => (
          <div key={idx}>
            {responses[idx] && (
              <div className="p-4 border rounded bg-gray-50">
                <h2 className="font-semibold mb-2">Trade {idx + 1} Response:</h2>
                <pre className="text-sm">
                  {JSON.stringify(responses[idx], null, 2)}
                </pre>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
